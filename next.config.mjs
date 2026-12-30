const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
export default {
  devIndicators: false,
  outputFileTracingRoot: process.cwd(),
  basePath,
  ...(basePath ? { output: "export", images: { unoptimized: true } } : {}),
};
