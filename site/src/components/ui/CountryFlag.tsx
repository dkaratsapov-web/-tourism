export type FlagCode = "TR" | "AE" | "EG" | "MV" | "TH" | "VN" | "TN" | "CN" | "CU" | "MX";

/** Чёткие векторные флаги стран (работают одинаково на Windows, macOS и телефонах без багов эмодзи). */
export function CountryFlag({ code, className = "h-[15px] w-[22px]" }: { code: FlagCode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 16"
      aria-hidden="true"
      className={`inline-block shrink-0 rounded-[2.5px] ring-1 ring-black/10 shadow-[0_1px_2px_rgba(15,30,54,0.08)] ${className}`}
    >
      {code === "TR" && (
        <>
          <rect width="24" height="16" fill="#E30A17" />
          <circle cx="9.6" cy="8" r="4" fill="#FFFFFF" />
          <circle cx="10.7" cy="8" r="3.2" fill="#E30A17" />
          <polygon points="14.2,8 16.5,7.2 15.1,9.2 15.1,6.8 16.5,8.8" fill="#FFFFFF" />
        </>
      )}
      {code === "AE" && (
        <>
          <rect width="24" height="5.33" y="0" fill="#00732F" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.33" y="10.67" fill="#111111" />
          <rect width="6.2" height="16" fill="#FF0000" />
        </>
      )}
      {code === "EG" && (
        <>
          <rect width="24" height="5.33" y="0" fill="#CE1126" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.33" y="10.67" fill="#111111" />
          <path d="M10.8 6.4h2.4l-.4 3.2h-1.6z" fill="#C09300" />
        </>
      )}
      {code === "MV" && (
        <>
          <rect width="24" height="16" fill="#D21034" />
          <rect x="4" y="3.2" width="16" height="9.6" fill="#007E3A" />
          <circle cx="12.6" cy="8" r="2.9" fill="#FFFFFF" />
          <circle cx="13.6" cy="8" r="2.5" fill="#007E3A" />
        </>
      )}
      {code === "TH" && (
        <>
          <rect width="24" height="16" fill="#A51931" />
          <rect width="24" height="10.6" y="2.7" fill="#FFFFFF" />
          <rect width="24" height="5.4" y="5.3" fill="#2D2A4A" />
        </>
      )}
      {code === "VN" && (
        <>
          <rect width="24" height="16" fill="#DA251D" />
          <polygon
            points="12,3.6 13.1,6.9 16.6,6.9 13.8,9 14.8,12.3 12,10.2 9.2,12.3 10.2,9 7.4,6.9 10.9,6.9"
            fill="#FFCD00"
          />
        </>
      )}
      {code === "TN" && (
        <>
          <rect width="24" height="16" fill="#E70013" />
          <circle cx="12" cy="8" r="4.2" fill="#FFFFFF" />
          <circle cx="12.3" cy="8" r="2.9" fill="#E70013" />
          <circle cx="13.2" cy="8" r="2.3" fill="#FFFFFF" />
          <circle cx="13.4" cy="8" r="1.05" fill="#E70013" />
        </>
      )}
      {code === "CN" && (
        <>
          <rect width="24" height="16" fill="#DE2910" />
          <polygon
            points="5,3.2 5.6,5 7.5,5 6,6.1 6.6,7.9 5,6.8 3.4,7.9 4,6.1 2.5,5 4.4,5"
            fill="#FFDE00"
          />
          <circle cx="9.2" cy="3.1" r="0.65" fill="#FFDE00" />
          <circle cx="10.4" cy="4.4" r="0.65" fill="#FFDE00" />
          <circle cx="10.4" cy="6.2" r="0.65" fill="#FFDE00" />
          <circle cx="9.2" cy="7.5" r="0.65" fill="#FFDE00" />
        </>
      )}
      {code === "CU" && (
        <>
          <rect width="24" height="16" fill="#002A8F" />
          <rect width="24" height="3.2" y="3.2" fill="#FFFFFF" />
          <rect width="24" height="3.2" y="9.6" fill="#FFFFFF" />
          <polygon points="0,0 11.2,8 0,16" fill="#CF142B" />
          <polygon
            points="3.8,5.8 4.4,7.5 6.2,7.5 4.7,8.6 5.3,10.3 3.8,9.2 2.3,10.3 2.9,8.6 1.4,7.5 3.2,7.5"
            fill="#FFFFFF"
          />
        </>
      )}
      {code === "MX" && (
        <>
          <rect width="8" height="16" x="0" fill="#006847" />
          <rect width="8" height="16" x="8" fill="#FFFFFF" />
          <rect width="8" height="16" x="16" fill="#CE1126" />
          <circle cx="12" cy="8" r="1.7" fill="#8C5A2B" />
        </>
      )}
    </svg>
  );
}
