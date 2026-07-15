# pragma version ^0.4.0
# @license MIT
#
# InventoryCatalog — a very simple on-chain inventory catalog.
# Anyone can add or update items (no access control — pure demo).
# Prices/quantities are integers (the EVM has no floats): treat `price`
# as a smallest unit (e.g. cents) and format it in the UI.

struct Item:
    name: String[64]
    sku: String[32]
    quantity: uint256
    price: uint256

# Total number of items ever added. Item ids run 0 .. item_count-1.
item_count: public(uint256)

# id -> Item. `public` auto-generates a getter callable as items(id).
items: public(HashMap[uint256, Item])

event ItemAdded:
    id: indexed(uint256)
    name: String[64]
    sku: String[32]
    quantity: uint256
    price: uint256

event ItemUpdated:
    id: indexed(uint256)
    quantity: uint256
    price: uint256


@external
def add_item(name: String[64], sku: String[32], quantity: uint256, price: uint256) -> uint256:
    item_id: uint256 = self.item_count
    self.items[item_id] = Item(name=name, sku=sku, quantity=quantity, price=price)
    self.item_count = item_id + 1
    log ItemAdded(id=item_id, name=name, sku=sku, quantity=quantity, price=price)
    return item_id


@external
def update_item(item_id: uint256, quantity: uint256, price: uint256):
    assert item_id < self.item_count, "Item does not exist"
    self.items[item_id].quantity = quantity
    self.items[item_id].price = price
    log ItemUpdated(id=item_id, quantity=quantity, price=price)


@external
@view
def get_item(item_id: uint256) -> Item:
    return self.items[item_id]
