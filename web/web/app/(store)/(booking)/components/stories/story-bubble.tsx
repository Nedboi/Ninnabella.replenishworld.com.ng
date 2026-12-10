import { Story, getStoryType } from "@/types/story";
import Image from "next/image";
import { useStories } from "./stories.provider";
import { Types } from "./stories.reducer";
import VideoIcon from "@/assets/icons/video";

interface StoryBubbleProps {
  stories: Story[];
  isPost?: boolean;
  width?: string;
  height?: string;
  storyIndex: number;
}

export const StoryBubble = ({
  stories,
  isPost,
  width = "w-16",
  height = "h-16",
  storyIndex,
}: StoryBubbleProps) => {
  const { dispatch } = useStories();
  const handleClick = () => {
    dispatch({
      type: Types.ToggleModal,
      payload: { storyIndex },
    });
  };

  const isVideo = getStoryType(stories?.[0]?.file_urls?.[0] || stories?.[0]?.url || "") === "video";

  return (
    <button
      className={`flex items-center ${!isPost && "flex-col cursor-pointer"}`}
      onClick={!isPost ? handleClick : () => null}
    >
      <div
        className={`${width} ${height} gradient rounded-full p-[2.5px] mb-1 ${isPost && "mr-2"} ${
          !isPost && "w-[76px] h-[76px]"
        }`}
      >
        <div className="w-full h-full bg-white dark:bg-darkBg rounded-full overflow-hidden relative border-[3px] border-white">
          <Image
            src={stories?.[0]?.logo_img === "url.webp" ? "/img/image-load-failed.png" : stories?.[0]?.logo_img || ""}
            alt={stories?.[0].product_title || ""}
            fill
            className="w-full h-full rounded-full object-cover"
          />
          {isVideo && (
            <div className="absolute bottom-1 right-1 bg-black bg-opacity-60 text-white text-xs rounded-full p-1">
              <VideoIcon size={10} />
            </div>
          )}
        </div>
      </div>

      <h3
        className={`text-xs font-semibold text-brand-ink text-center ${
          !isPost && "whitespace-nowrap text-ellipsis overflow-hidden w-20"
        } ${isPost && "text-base font-bold"}`}
      >
        {stories?.[0].title}
      </h3>
    </button>
  );
};
