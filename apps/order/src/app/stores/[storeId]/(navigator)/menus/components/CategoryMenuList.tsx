"use client";

import { CategoryWithMenusResponse } from "@ssurak/api/types/category/category.interface";
import CategoryLine from "./CategoryLine";
import MenuList from "./MenuList";

export default function CategoryMenuList({
  categories,
  categoryRefs,
}: {
  categories: CategoryWithMenusResponse[];
  categoryRefs: React.MutableRefObject<Map<string, HTMLDivElement>>;
}) {
  return (
    <>
      {categories.map((category, index) => (
        <div
          key={category.name}
          ref={(el) => {
            if (el) {
              categoryRefs.current.set(category.name, el);
            } else {
              categoryRefs.current.delete(category.name);
            }
          }}
        >
          <CategoryLine category={category.name} />
          <MenuList menus={category.menus} priority={index === 0} />
        </div>
      ))}
    </>
  );
}
