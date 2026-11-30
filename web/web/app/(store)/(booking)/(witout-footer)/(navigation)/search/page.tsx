"use client";

import dynamic from "next/dynamic";
import { SearchField } from "@/components/main-search-field";
import { useModal } from "@/hook/use-modal";
import { Drawer } from "@/components/drawer";
import clsx from "clsx";
import { useQueryParams } from "@/hook/use-query-params";
import { Shops } from "./components/shops";

const Filters = dynamic(() =>
  import("../components/filters/filter-list").then((component) => ({
    default: component.FilterList,
  }))
);
const SearchPage = () => {
  const [isFilterModalOpen, openFilterModal, closeFilterModal] = useModal();
  const { setQueryParams } = useQueryParams({ push: true });
  return (
    <div className={clsx("grid xl:grid-cols-12 grid-cols-5 xl:container px-4 h-full")}>
      <div className="col-span-5 xl:hidden mt-5">
        <SearchField withPadding={false} withButton={false} />
      </div>
      <div className="col-span-2 relative xl:block hidden">
        <Filters />
      </div>
      <div className="col-span-5">
        <Shops
          onFilterButtonClick={openFilterModal}
          onMapButtonClick={() => setQueryParams({}, false)}
        />
      </div>
      <Drawer
        withCloseIcon={false}
        open={isFilterModalOpen}
        onClose={closeFilterModal}
        position="bottom"
      >
        <Filters onClose={closeFilterModal} />
      </Drawer>
    </div>
  );
};

export default SearchPage;
