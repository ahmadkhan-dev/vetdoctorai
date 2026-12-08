import React from "react";
import { Helmet } from "react-helmet-async";
import { buildJsonLd } from "./_toolHelpers";

const SITE = "https://aivetdoctor.com";

export default function ToolSeo({ title, description, keywords, path, ogImage = "/logo.png" }) {
  const url = `${SITE}${path}`;
  const jsonLd = buildJsonLd({ name: title, description, url });
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={url} />

      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${SITE}${ogImage}`} />
      <meta property="og:site_name" content="AI Vet Doctor" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${SITE}${ogImage}`} />

      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  );
}
