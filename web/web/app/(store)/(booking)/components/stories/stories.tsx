"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Story } from "@/types/story";
import { StoryPortal } from "./stories-portal";
import StoriesProvider from "./stories.provider";

const buttons = {
  "1": dynamic(() =>
    import("./story-bubble-ui-1").then((component) => ({ default: component.StoryBubbleUi1 }))
  ),
  "2": dynamic(() =>
    import("./story-bubble").then((component) => ({ default: component.StoryBubble }))
  ),
};

interface StoriesProps {
  buttonVariant?: keyof typeof buttons;
  data?: Story[][];
}

/** "Add Story" bubble — links to the existing vendor story upload flow. */
const AddStoryBubble = () => (
  <Link href="/vendor/stories" className="flex flex-col items-center cursor-pointer">
    <div className="gradient rounded-full p-[2.5px] mb-1 w-[76px] h-[76px]">
      <div className="flex h-full w-full items-center justify-center rounded-full border-[3px] border-white bg-purple-50">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#390078" strokeWidth="2.2" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </div>
    </div>
    <span className="w-20 whitespace-nowrap text-ellipsis overflow-hidden text-center text-xs font-semibold text-brand-ink">
      Add Story
    </span>
  </Link>
);

const Stories = ({ buttonVariant = "2", data }: StoriesProps) => {
  const ButtonUi = buttons[buttonVariant];
  return (
    <div className="mt-3 mb-2">
      <StoriesProvider>
        <Swiper
          slidesPerView="auto"
          spaceBetween={14}
          className="!px-0 xl:!px-0"
          breakpoints={{
            768: {
              slidesPerView: "auto",
              spaceBetween: 18,
            },
          }}
        >
          <SwiperSlide className="max-w-max z-[2]">
            <AddStoryBubble />
          </SwiperSlide>
          {data?.map((stories, idx) => (
            <SwiperSlide className="max-w-max z-[2]" key={stories[0].shop_id}>
              <ButtonUi storyIndex={idx} stories={stories} />
            </SwiperSlide>
          ))}
        </Swiper>
        <StoryPortal stories={data} />
      </StoriesProvider>
    </div>
  );
};

export default Stories;
