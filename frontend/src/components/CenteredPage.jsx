// A page whose content sits in the middle of the space beside the menu.

export default function CenteredPage({ width = 'max-w-3xl', children }) {
  return (
    <div
      className={`mx-auto flex min-h-[calc(100dvh-11rem)] w-full flex-col justify-center gap-4.5 nav:min-h-[calc(100dvh-7.5rem)] ${width}`}
    >
      {children}
    </div>
  )
}
