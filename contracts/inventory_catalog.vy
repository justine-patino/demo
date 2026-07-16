# pragma version ^0.4.0
# @license MIT
#
# InventoryCatalog — a very simple on-chain inventory catalog.
# Anyone can add, update, or remove items (no access control — pure demo).

struct Item:
    name: String[64]
    sku: String[32]
    quantity: uint256
    price: uint256
    active: bool

# Total items ever added. Also the next id to assign (ids run 0 .. item_count-1).
item_count: public(uint256)

# How many items are currently active (not removed).
active_count: public(uint256)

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

event ItemRemoved:
    id: indexed(uint256)


@external
def add_item(name: String[64], sku: String[32], quantity: uint256, price: uint256) -> uint256:
    item_id: uint256 = self.item_count
    self.items[item_id] = Item(name=name, sku=sku, quantity=quantity, price=price, active=True)
    self.item_count = item_id + 1
    self.active_count += 1
    log ItemAdded(id=item_id, name=name, sku=sku, quantity=quantity, price=price)
    return item_id


@external
def update_item(item_id: uint256, quantity: uint256, price: uint256):
    assert item_id < self.item_count, "Item does not exist"
    assert self.items[item_id].active, "Item was removed"
    self.items[item_id].quantity = quantity
    self.items[item_id].price = price
    log ItemUpdated(id=item_id, quantity=quantity, price=price)


@external
def remove_item(item_id: uint256):
    assert item_id < self.item_count, "Item does not exist"
    assert self.items[item_id].active, "Item already removed"
    self.items[item_id].active = False
    self.active_count -= 1
    log ItemRemoved(id=item_id)


@external
@view
def get_item(item_id: uint256) -> Item:
    return self.items[item_id]
