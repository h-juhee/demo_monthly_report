export function artwork(month: string, seed: number) {
  const titles = ["정기 검진 안내", "어린이 양치 교실", "잇몸 관리 수첩"];
  return titles.map((title, i) => {
    const [paper, ink] = [
      ["#E1F0EB", "#235552"],
      ["#FFEBCC", "#9F4938"],
      ["#E5E9FA", "#404980"],
    ][(i + seed) % 3];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
  <rect width="600" height="400" fill="${paper}"/>
  <circle cx="490" cy="310" r="197" fill="${ink}" opacity=".12"/>
  <g fill="${ink}" font-family="sans-serif">
   <text x="40" y="60" font-size="17" letter-spacing="3">DENTAL CARE / 0${i + 1}</text>
   <text x="40" y="155" font-size="44" font-weight="bold">${title}</text>
   <text x="42" y="205" font-size="23">매일의 작은 습관부터</text>
   <text x="42" y="350" font-size="18">${month.replace("-", " . ")}</text>
   <g transform="translate(442 250) rotate(12)"><circle r="98" fill="${ink}"/>
   <path fill="white" d="M0 -50 C-54 -75 -80 -36 -50 18 Q-31 105 -12 39 Q0 0 12 39 Q31 105 50 18 C80 -36 54 -75 0 -50"/>
   <path fill="white" d="M70 -120 Q70 -80 108 -80 Q70 -80 70 -40 Q70 -80 32 -80 Q70 -80 70 -120"/></g>
  </g></svg>`;
    return {
      month,
      filename: title + ".svg",
      alt: title,
      width: 600,
      height: 400,
      dataUri: "data:image/svg+xml," + encodeURIComponent(svg),
    };
  });
}
