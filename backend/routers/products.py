from fastapi import APIRouter

from backend.routers.deps import Author, Conn
from backend.schemas import ProductIn
from backend.services import products as service

router = APIRouter(prefix="/products", tags=["products"])


@router.get("")
def list_products(conn: Conn):
    return service.list_all(conn)


@router.post("", status_code=201)
def create_product(data: ProductIn, conn: Conn, author: Author):
    return service.create(conn, data, author)


@router.get("/{product_id}")
def get_product(product_id: int, conn: Conn):
    return service.get(conn, product_id)


@router.put("/{product_id}")
def update_product(product_id: int, data: ProductIn, conn: Conn, author: Author):
    return service.update_one(conn, product_id, data, author)


@router.post("/{product_id}/archive")
def archive_product(product_id: int, conn: Conn, author: Author):
    return service.set_active(conn, product_id, False, author)


@router.post("/{product_id}/restore")
def restore_product(product_id: int, conn: Conn, author: Author):
    return service.set_active(conn, product_id, True, author)
