export function getUiTokens(darkMode) {
  return darkMode
    ? {
        appBg: "bg-[#121417] text-[#F3F4F6]",
        surface: "bg-[#1A1D22] border-[#2A2F37]",
        surfaceSubtle: "bg-[#15181D] border-[#2A2F37]",
        headerBg: "bg-[#16191E] border-[#2A2F37]",
        textMuted: "text-[#9CA3AF]",
        inputBg:
          "bg-[#121417] border-[#2F3540] text-[#F3F4F6] focus:border-amber-500",
        cardHover: "hover:border-amber-500/80",
        cardActive: "border-amber-500 bg-amber-500/10",
        accentBtn: "bg-amber-500 hover:bg-amber-400 text-[#121417] font-bold",
        accentPill: "bg-amber-500 text-[#121417] font-bold",
        priceText: "text-amber-400",
        badgeKbd: "bg-[#252A32] text-slate-300 border-[#343B46]",
        tableHead: "bg-[#15181D] text-slate-300 border-[#2A2F37]",
        tableRow: "border-[#252A32] hover:bg-[#20242B]",
      }
    : {
        appBg: "bg-[#F7F8FA] text-[#111827]",
        surface: "bg-white border-[#E2E6EC]",
        surfaceSubtle: "bg-[#F1F3F6] border-[#E2E6EC]",
        headerBg: "bg-white border-[#E2E6EC]",
        textMuted: "text-[#6B7280]",
        inputBg:
          "bg-white border-[#D1D5DB] text-[#111827] focus:border-[#111827]",
        cardHover: "hover:border-slate-400",
        cardActive: "border-emerald-600 bg-emerald-50/60",
        accentBtn: "bg-emerald-600 hover:bg-emerald-700 text-white font-bold",
        accentPill: "bg-[#111827] text-white font-semibold",
        priceText: "text-[#111827]",
        badgeKbd: "bg-[#F3F4F6] text-slate-600 border-slate-300",
        tableHead: "bg-[#F3F4F6] text-slate-700 border-[#E2E6EC]",
        tableRow: "border-[#E5E7EB] hover:bg-[#F9FAFB]",
      };
}
