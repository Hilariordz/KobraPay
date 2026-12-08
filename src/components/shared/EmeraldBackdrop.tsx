export function EmeraldBackdrop({ animated = false }: { animated?: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-linear-to-br from-[#074d40] via-[#00664d] to-[#063a32] dark:from-[#051d18] dark:via-[#092f26] dark:to-[#051710]">
      <div className={`${animated ? "motion-safe:animate-emerald-wave" : ""} absolute -top-[110%] -left-[55%] h-[205%] w-[180%] -rotate-[19deg] rounded-[50%] bg-linear-to-br from-[#003e34] via-[#00664d] to-[#11805c] dark:from-[#071912] dark:via-[#10362c] dark:to-[#114735] shadow-[0_12px_38px_#89ee8c50]`} />
      <div className={`${animated ? "motion-safe:animate-lime-wave" : ""} absolute -right-[38%] -bottom-[85%] h-[125%] w-[135%] -rotate-[22deg] rounded-[50%] border-t border-[#a0ffb0]/40 bg-linear-to-b from-[#129568]/70 dark:from-[#126349]/60 to-transparent`} />
    </div>
  );
}
