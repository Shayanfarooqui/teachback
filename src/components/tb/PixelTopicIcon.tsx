export function PixelTopicIcon({ topic, size = 40 }: { topic: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`${topic.replaceAll("-", " ")} quest icon`}
    >
      {topic === "newtons-laws" && (
        <>
          <path d="M15 3h3v7h-3zm4 2h7v5h-7z" className="fill-primary" />
          <path d="M7 11h6v2h6v-2h6v3h3v11h-3v4H8v-4H5V14h2z" className="fill-destructive" />
          <path d="M9 15h4v5H9z" className="fill-card" opacity=".45" />
        </>
      )}
      {topic === "photosynthesis" && (
        <>
          <path
            d="M25 3h4v14h-4v4h-4v4h-5v5h-3v-8H8v-4H4V6h5V3h4v5h4v4h4v4h4z"
            className="fill-success"
          />
          <path d="M7 22h3v3H7zm4-4h3v3h-3zm4-4h3v3h-3zm4-4h3v3h-3z" className="fill-primary" />
        </>
      )}
      {topic === "electricity" && (
        <path
          d="M17 2h10l-7 10h7L11 30l3-13H6z"
          className="fill-accent stroke-foreground"
          strokeWidth="2"
          strokeLinejoin="miter"
        />
      )}
      {topic === "greenhouse" && (
        <>
          <path d="M10 3h12v3h5v5h3v12h-3v4h-5v3H10v-3H5v-4H2V11h3V6h5z" className="fill-primary" />
          <path
            d="M10 7h7v5h-4v4H6v-4H4v-2h6zm9 10h9v6h-4v4h-8v-4h3zM6 20h6v6H8v-3H6z"
            className="fill-success"
          />
        </>
      )}
      {topic === "energy" && (
        <>
          <path
            d="M4 5h20v4h5v7h-7V9H8v6H4zm24 22H8v-4H3v-7h7v7h14v-6h4z"
            className="fill-accent"
          />
          <path d="M4 5h8v4H4zm16 18h8v4h-8z" className="fill-primary" />
        </>
      )}
      {topic === "solar" && (
        <>
          <path d="M11 8h10v3h3v10h-3v3H11v-3H8V11h3z" className="fill-accent" />
          <path
            d="M14 0h4v5h-4zm0 27h4v5h-4zM0 14h5v4H0zm27 0h5v4h-5zM4 4h4v4H4zm20 0h4v4h-4zM4 24h4v4H4zm20 0h4v4h-4z"
            className="fill-primary"
          />
        </>
      )}
      {!["newtons-laws", "photosynthesis", "electricity", "greenhouse", "energy", "solar"].includes(
        topic,
      ) && <path d="M13 2h6v7h4v3h7v6h-7v4h-4v8h-6v-8H9v-4H2v-6h7V9h4z" className="fill-accent" />}
    </svg>
  );
}
