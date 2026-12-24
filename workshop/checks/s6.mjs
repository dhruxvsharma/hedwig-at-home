export default async ({ ev, nap, shot, top }) => {
  await nap(3500); console.log("sideways:", await ev("document.documentElement.scrollWidth - innerWidth"));
  await shot("f-hero"); for (const [s, n] of [[".eve-name", "name"], [".eve-diary", "diary"], ["#in-place", "clock"], ["#flock", "flock"], ["#props", "props"], [".eve-news", "news"]]) { await top(s, 60); await nap(1300); await shot("f-" + n); }
};
