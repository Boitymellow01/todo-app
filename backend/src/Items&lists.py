from __future__ import annotations

from dataclasses import dataclass, field
from typing import Callable
import uuid


STRIKETHROUGH = "\033[9m"
RESET = "\033[0m"


@dataclass
class Item:
    text: str
    done: bool = False
    item_id: str = field(default_factory=lambda: uuid.uuid4().hex[:8])

    def display(self) -> str:
        if self.done:
            return f"[x] {STRIKETHROUGH}{self.text}{RESET}"
        return f"[ ] {self.text}"


@dataclass
class TodoList:
    owner: str
    name: str
    items: list[Item] = field(default_factory=list)
    list_id: str = field(default_factory=lambda: uuid.uuid4().hex[:8])

    @property
    def open_count(self) -> int:
        return sum(1 for item in self.items if not item.done)

    def sorted_items(self) -> list[Item]:
        """Show open items first, followed by completed items."""
        return sorted(self.items, key=lambda item: item.done)

    def add_item(self, text: str) -> Item:
        cleaned = text.strip()
        if not cleaned:
            raise ValueError("Item text cannot be empty.")
        item = Item(text=cleaned)
        self.items.append(item)
        return item

    def _get_item(self, item_id: str) -> Item:
        for item in self.items:
            if item.item_id == item_id:
                return item
        raise KeyError(f"Item '{item_id}' not found in list '{self.name}'.")

    def edit_item(self, item_id: str, new_text: str) -> None:
        cleaned = new_text.strip()
        if not cleaned:
            raise ValueError("Item text cannot be empty.")
        self._get_item(item_id).text = cleaned

    def set_done(self, item_id: str, done: bool) -> None:
        self._get_item(item_id).done = done

    def toggle_done(self, item_id: str) -> bool:
        item = self._get_item(item_id)
        item.done = not item.done
        return item.done

    def delete_item(self, item_id: str) -> None:
        item = self._get_item(item_id)
        self.items.remove(item)


class ListManager:
    def __init__(self) -> None:
        self._lists: dict[str, TodoList] = {}

    def create_list(self, owner: str, name: str) -> TodoList:
        cleaned = name.strip()
        if not cleaned:
            raise ValueError("List name cannot be empty.")
        todo_list = TodoList(owner=owner, name=cleaned)
        self._lists[todo_list.list_id] = todo_list
        return todo_list

    def get_user_lists(self, owner: str) -> list[TodoList]:
        """Return only lists owned by `owner`."""
        return [lst for lst in self._lists.values() if lst.owner == owner]

    def get_list(self, owner: str, list_id: str) -> TodoList:
        todo_list = self._lists.get(list_id)
        if todo_list is None or todo_list.owner != owner:
            raise PermissionError(
                f"List '{list_id}' not found or does not belong to user '{owner}'."
            )
        return todo_list

    def rename_list(self, owner: str, list_id: str, new_name: str) -> None:
        cleaned = new_name.strip()
        if not cleaned:
            raise ValueError("List name cannot be empty.")
        todo_list = self.get_list(owner, list_id)
        todo_list.name = cleaned

    def delete_list(
        self,
        owner: str,
        list_id: str,
        confirm_fn: Callable[[TodoList], bool],
    ) -> bool:
        """Delete a list only after `confirm_fn` returns True."""
        todo_list = self.get_list(owner, list_id)
        if not confirm_fn(todo_list):
            return False
        del self._lists[list_id]
        return True


def render_user_lists(manager: ListManager, owner: str) -> None:
    user_lists = manager.get_user_lists(owner)
    print(f"\n=== Lists for {owner} ({len(user_lists)}) ===")
    if not user_lists:
        print("  (No lists)")
        return

    for lst in user_lists:
        print(f"\n• {lst.name} [{lst.list_id}] — {lst.open_count} open")
        if not lst.items:
            print("    (No items)")
            continue
        for item in lst.sorted_items():
            print(f"    {item.item_id}: {item.display()}")


def confirm_delete(todo_list: TodoList) -> bool:
    answer = input(
        f"Delete list '{todo_list.name}' with {len(todo_list.items)} item(s)? [y/N]: "
    ).strip().lower()
    return answer in {"y", "yes"}

