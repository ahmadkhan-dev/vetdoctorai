/**
 * CRA can't customize webpack without ejecting. CRACO lets us silence the
 * noisy source-map-loader warnings from `html5-qrcode`, which ships .js files
 * that point at missing .ts sources under node_modules/src/...
 */
module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      const excludeHtml5Qrcode = /html5-qrcode/;

      const patchRule = (rule) => {
        if (!rule) return;
        const loader = typeof rule.loader === "string" ? rule.loader : "";
        const usesSourceMapLoader =
          loader.includes("source-map-loader") ||
          (Array.isArray(rule.use) &&
            rule.use.some(
              (u) =>
                (typeof u === "string" && u.includes("source-map-loader")) ||
                (u && typeof u.loader === "string" && u.loader.includes("source-map-loader"))
            ));

        if (usesSourceMapLoader || rule.enforce === "pre") {
          if (Array.isArray(rule.exclude)) {
            rule.exclude.push(excludeHtml5Qrcode);
          } else if (rule.exclude) {
            rule.exclude = [rule.exclude, excludeHtml5Qrcode];
          } else {
            rule.exclude = excludeHtml5Qrcode;
          }
        }

        if (Array.isArray(rule.oneOf)) rule.oneOf.forEach(patchRule);
        if (Array.isArray(rule.rules)) rule.rules.forEach(patchRule);
      };

      webpackConfig.module.rules.forEach(patchRule);
      return webpackConfig;
    },
  },
};
