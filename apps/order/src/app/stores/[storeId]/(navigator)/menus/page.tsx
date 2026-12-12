"use client";

import useSuspenseWithSession from "@ssurak/api/hooks/useSuspenseWithSession";
import { CategoryWithMenusResponse } from "@ssurak/api/types/category/category.interface";
import { StoreContextResponse } from "@ssurak/api/types/store/store.interface";
import { useState } from "react";
import useObservingCategory from "./hooks/useObservingCategory";
import { Button } from "@ssurak/ui/components/buttons/button";
import CategoryMenuList from "./components/CategoryMenuList";

export default function MenuListPage() {
  const { data: menuCategories } = useSuspenseWithSession<
    StoreContextResponse,
    CategoryWithMenusResponse[]
  >("/stores/v1/sessions/me/store-context", {
    queryOptions: {
      select: (storeContext) =>
        storeContext.table.store.categories.filter(
          (category) => category.menus.length > 0
        ),
    },
  });

  const [selectedCategory, setSelectedCategory] = useState(
    menuCategories[0]?.name
  );

  const categoryRefs = useObservingCategory(
    setSelectedCategory,
    menuCategories
  );

  const moveScrollAtCategory = (category: string) => {
    const categoryElement = document.querySelector(
      `[data-category="${CSS.escape(category)}"]`
    );
    if (categoryElement) {
      categoryElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (menuCategories.length === 0) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-4 text-center break-keep">
        <h1 className="md:text-lg font-bold">등록된 메뉴가 없습니다.</h1>
        <p className="mt-2 text-muted-foreground">
          매장 직원에게 문의해주세요.
        </p>
      </div>
    );
  }

  return (
    <>
      <ul className="flex items-center gap-2 px-4 py-2 sticky bg-accent-subtle top-12 z-10">
        {menuCategories.map((category) => (
          <li key={category.name}>
            <Button
              className={`h-9 font-semibold text-sm rounded-3xl`}
              variant={
                selectedCategory === category.name ? "default" : "secondary"
              }
              onClick={() => moveScrollAtCategory(category.name)}
            >
              {category.name}
            </Button>
          </li>
        ))}
      </ul>
      <section>
        <CategoryMenuList
          categories={menuCategories}
          categoryRefs={categoryRefs}
        />
      </section>
    </>
  );
}
