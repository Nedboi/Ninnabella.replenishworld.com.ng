const VideoIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M6.95 11.13C6.15 11.39 5 10.91 5 9.5V4.5C5 3.12 6.12 2 7.5 2H17C18.38 2 19.5 3.12 19.5 4.5V9.5C19.5 10.88 18.38 12 17 12H7.5C6.12 12 5 10.88 5 9.5V8.07C5.47 7.89 6.15 7.61 6.95 7.87L19.05 12.13C19.28 12.24 19.5 12.54 19.5 12.87V21.13C19.5 22.51 18.38 23.63 17 23.63H7C5.62 23.63 4.5 22.51 4.5 21.13V12.87C4.5 12.54 4.72 12.24 4.95 12.13L6.95 11.13Z"
      fill="currentColor"
    />
    <path
      d="M10 10L15 12L10 14V10Z"
      fill="currentColor"
    />
  </svg>
);

export default VideoIcon;
