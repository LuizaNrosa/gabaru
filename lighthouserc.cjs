const baseUrl = process.env.LHCI_BASE_URL ?? "http://localhost:3000";

module.exports = {
  ci: {
    collect: {
      url: ["/", "/questoes", "/provas", "/nota-de-corte"].map(path => new URL(path, baseUrl).href),
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        "categories:seo": ["error", { minScore: 0.95 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "largest-contentful-paint": ["warn", { maxNumericValue: 2500 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
        "total-blocking-time": ["warn", { maxNumericValue: 250 }],
      },
    },
    upload: { target: "filesystem", outputDir: "./work/lighthouse" },
  },
};
