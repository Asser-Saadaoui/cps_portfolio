const SITE = {
  url: 'https://cps-weld.vercel.app/',
  title: 'CPS ENSI | Events, Gallery & Community',
  description:
    'Discover CPS ENSI through our events, memories, photo gallery and community activities in an immersive interactive experience.',
  author: 'CPS ENSI',
  keywords:
    'CPS ENSI, ENSI club, CPS events, CPS gallery, ENSI events, student club Tunisia, Integration Day, First Camp, Second Camp, CPS community',
  image: 'https://cps-weld.vercel.app/og-image.jpg',

  facebook: 'https://www.facebook.com/CPSENSI',
  instagram: 'https://www.instagram.com/cps.ensi/',
};


/**
 * Replace an existing meta/link tag.
 * If it does not exist, insert it before </head>.
 */
function replaceOrInsert(html, regex, replacement) {
  if (regex.test(html)) {
    return html.replace(regex, replacement);
  }

  return html.replace(
    '</head>',
    `  ${replacement}\n</head>`
  );
}


/**
 * JSON-LD structured data.
 *
 * This helps search engines understand that this website
 * belongs to CPS ENSI.
 */
function buildJsonLd() {
  return {
    '@context': 'https://schema.org',

    '@graph': [
      {
        '@type': 'Organization',

        '@id': `${SITE.url}#organization`,

        name: 'CPS ENSI',

        url: SITE.url,

        sameAs: [
          SITE.facebook,
          SITE.instagram,
        ],
      },

      {
        '@type': 'WebSite',

        '@id': `${SITE.url}#website`,

        url: SITE.url,

        name: SITE.title,

        description: SITE.description,

        publisher: {
          '@id': `${SITE.url}#organization`,
        },
      },
    ],
  };
}


/**
 * Content used for /llms.txt
 */
function buildLlmsTxt() {
  return `# ${SITE.title}

> ${SITE.description}

## About CPS ENSI

CPS ENSI is presented through an interactive 3D website featuring club events, a photo gallery, community memories and contact information.

## Main Sections

- Our Events
- The Gallery
- About CPS ENSI
- Contact

## Events

- Integration Day — 30 September
- First Camp — 14–15 November
- Second Camp — 10–11 April
- Tribute Day — 1 February

## Social Links

- Facebook: ${SITE.facebook}
- Instagram: ${SITE.instagram}
`;
}


/**
 * Custom Vite SEO plugin for CPS ENSI.
 */
export function generateSeoHtml() {
  return {
    name: 'cps-seo-plugin',


    /**
     * Runs whenever Vite processes index.html.
     */
    transformIndexHtml(html) {
      let transformedHtml = html;


      // --------------------------------------------------
      // PAGE TITLE
      // --------------------------------------------------

      transformedHtml = transformedHtml.replace(
        /<title>[\s\S]*?<\/title>/i,
        `<title>${SITE.title}</title>`
      );


      // --------------------------------------------------
      // BASIC SEO
      // --------------------------------------------------

      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*name=["']description["'][^>]*>/i,

        `<meta name="description" content="${SITE.description}" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*name=["']author["'][^>]*>/i,

        `<meta name="author" content="${SITE.author}" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*name=["']keywords["'][^>]*>/i,

        `<meta name="keywords" content="${SITE.keywords}" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<link\s+[^>]*rel=["']canonical["'][^>]*>/i,

        `<link rel="canonical" href="${SITE.url}" />`
      );


      // --------------------------------------------------
      // OPEN GRAPH
      // Facebook
      // WhatsApp
      // LinkedIn
      // Discord
      // Messenger
      // --------------------------------------------------

      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*property=["']og:type["'][^>]*>/i,

        `<meta property="og:type" content="website" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*property=["']og:title["'][^>]*>/i,

        `<meta property="og:title" content="${SITE.title}" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*property=["']og:description["'][^>]*>/i,

        `<meta property="og:description" content="${SITE.description}" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*property=["']og:url["'][^>]*>/i,

        `<meta property="og:url" content="${SITE.url}" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*property=["']og:site_name["'][^>]*>/i,

        `<meta property="og:site_name" content="CPS ENSI" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*property=["']og:image["'][^>]*>/i,

        `<meta property="og:image" content="${SITE.image}" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*property=["']og:image:secure_url["'][^>]*>/i,

        `<meta property="og:image:secure_url" content="${SITE.image}" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*property=["']og:image:alt["'][^>]*>/i,

        `<meta property="og:image:alt" content="CPS ENSI" />`
      );


      // --------------------------------------------------
      // TWITTER / X
      // --------------------------------------------------

      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*name=["']twitter:card["'][^>]*>/i,

        `<meta name="twitter:card" content="summary_large_image" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*name=["']twitter:title["'][^>]*>/i,

        `<meta name="twitter:title" content="${SITE.title}" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*name=["']twitter:description["'][^>]*>/i,

        `<meta name="twitter:description" content="${SITE.description}" />`
      );


      transformedHtml = replaceOrInsert(
        transformedHtml,

        /<meta\s+[^>]*name=["']twitter:image["'][^>]*>/i,

        `<meta name="twitter:image" content="${SITE.image}" />`
      );


      // --------------------------------------------------
      // REMOVE OLD JSON-LD
      // --------------------------------------------------

      transformedHtml = transformedHtml.replace(
        /\s*<script\s+id=["']cps-json-ld["'][^>]*>[\s\S]*?<\/script>\s*/i,
        '\n'
      );


      // --------------------------------------------------
      // ADD CPS JSON-LD
      // --------------------------------------------------

      const jsonLd = buildJsonLd();

      const jsonLdScript = `
  <script id="cps-json-ld" type="application/ld+json">
${JSON.stringify(jsonLd, null, 2)}
  </script>
`;


      transformedHtml = transformedHtml.replace(
        '</head>',
        `${jsonLdScript}</head>`
      );


      return transformedHtml;
    },


    /**
     * Makes /llms.txt available during npm run dev
     */
    configureServer(server) {
      server.middlewares.use(
        (req, res, next) => {

          if (req.url === '/llms.txt') {

            res.setHeader(
              'Content-Type',
              'text/plain; charset=utf-8'
            );

            res.end(buildLlmsTxt());

            return;
          }

          next();
        }
      );
    },


    /**
     * Generates dist/llms.txt during npm run build
     */
    generateBundle() {
      this.emitFile({
        type: 'asset',

        fileName: 'llms.txt',

        source: buildLlmsTxt(),
      });
    },
  };
}