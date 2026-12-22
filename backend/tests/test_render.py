import io
import re
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace

import pytest
from pypdf import PdfReader

from backend.services.lines import amount
from backend.services.render import View, pdf, pdf_response, preview


def line(description="Hora", quantity=100, price=5000):
    return {
        "product_id": 1,
        "description": description,
        "quantity_hundredths": quantity,
        "unit_price_cents": price,
        "amount_cents": amount(quantity, price),
    }


VIEW = View(
    title="Presupuesto",
    number="QT-0001",
    stamp=None,
    facts=[("Fecha", "18/12/2026"), ("Válido hasta", "17/01/2027")],
    company={
        "company_name": "Nogal Azul Sistemas",
        "address": "Avenida de Ejemplo 120\nCiudad de México",
        "email": "facturacion@nogalazul.example",
        "phone": None,
    },
    recipient_label="Preparado para",
    recipient=["Clínica Santa Fe", "Marta Gil"],
    lines=[line("Consultoría", 150, 12500), line("Usuario", 300, 4950), line("Cable", 33, 999)],
    tax_label="IVA",
    tax_rate_thousandths=8875,
)


def pages(view):
    return [page.extract_text() for page in PdfReader(io.BytesIO(pdf(view))).pages]


def test_the_pdf_has_everything_on_the_document():
    (text,) = pages(VIEW)
    for expected in [
        "Presupuesto",
        "QT-0001",
        "Fecha",
        "17/01/2027",
        "Nogal Azul Sistemas",
        "Avenida de Ejemplo 120",
        "Ciudad de México",
        "facturacion@nogalazul.example",
        "Preparado para",
        "Clínica Santa Fe",
        "Marta Gil",
        "Consultoría",
        "1,5",
        "US$ 187,50",
        "Subtotal",
        "US$ 339,30",
        "IVA (8,875 %)",
        "US$ 30,11",
        "US$ 369,41",
        "Página 1 de 1",
    ]:
        assert expected in text
    assert "None" not in text


def test_the_preview_gives_the_same_amounts_and_one_image_for_each_page():
    shown = preview(VIEW)
    assert shown["lines"] == [18750, 14850, 330]
    assert (shown["subtotal_cents"], shown["tax_cents"], shown["total_cents"]) == (33930, 3011, 36941)
    assert len(shown["pages"]) == 1
    assert shown["pages"][0].startswith("<svg")


def test_what_a_person_writes_is_never_markup():
    evil = "*hola* #let <b> $x$ \\ // \"'"
    view = replace(VIEW, lines=[line(evil)], recipient=[evil + "<script>alert(1)</script>"])
    (text,) = pages(view)
    assert text.count(evil) == 2
    svg = preview(view)["pages"][0]
    assert "<script" not in svg
    assert 'href="http' not in svg


def test_letters_the_fonts_lack_and_very_long_words_do_not_fail():
    word = "".join(chr(97 + n % 26) for n in range(500))
    texts = "".join(pages(replace(VIEW, lines=[line("中文 😀"), line(word)], recipient=[word])))
    letters = "".join(texts.replace("\u200b", "").split())
    assert letters.count(word) == 2


def test_a_wide_word_stays_in_its_column():
    # The widest letter, next to the widest amounts.
    (text,) = pages(replace(VIEW, lines=[line("W" * 40, 100, 1_000_000_000)]))
    runs = re.findall("W+", text)
    assert sum(map(len, runs)) == 40
    assert max(map(len, runs)) <= 20


def test_a_long_email_can_be_copied_as_it_is():
    email = "facturacion.internacional@nogalazul.example"
    assert email in pages(replace(VIEW, company={**VIEW.company, "email": email}))[0]


def test_a_long_document_goes_on_in_more_pages():
    view = replace(VIEW, lines=[line(f"Servicio número {n:03d}") for n in range(100)])
    texts = pages(view)
    assert len(texts) > 1
    assert len(preview(view)["pages"]) == len(texts)
    for n in range(100):
        assert sum(f"Servicio número {n:03d}" in text for text in texts) == 1
    for index, text in enumerate(texts):
        assert "Descripción" in text
        assert f"Página {index + 1} de {len(texts)}" in text


def test_the_stamp_is_on_every_page_only_when_there_is_one():
    lines = [line(f"Línea {n}") for n in range(60)]
    assert all("BORRADOR" in text for text in pages(replace(VIEW, lines=lines, stamp="BORRADOR")))
    assert "BORRADOR" not in pages(VIEW)[0]


def test_an_unfinished_document_can_be_seen_too():
    empty = {"company_name": None, "address": None, "email": None, "phone": None}
    view = replace(VIEW, number=None, company=empty, recipient=[], facts=[], lines=[], tax_label=None)
    (text,) = pages(replace(view, tax_rate_thousandths=0))
    assert "None" not in text
    assert "US$ 0,00" in text
    assert "Impuesto (0 %)" in text


def test_documents_made_at_the_same_time_do_not_mix():
    def make(n):
        return f"Cliente {n:03d}" in pages(replace(VIEW, recipient=[f"Cliente {n:03d}"]))[0]

    with ThreadPoolExecutor(8) as pool:
        assert all(pool.map(make, range(50)))


@pytest.mark.parametrize(("name", "safe"), [("QT-0001", "QT-0001.pdf"), ('a"\r\n/ñ', "a.pdf")])
def test_the_download_has_a_type_and_a_safe_name(name, safe):
    response = pdf_response(VIEW, name)
    assert response.media_type == "application/pdf"
    assert response.headers["content-disposition"] == f'attachment; filename="{safe}"'
    assert bytes(response.body).startswith(b"%PDF")
