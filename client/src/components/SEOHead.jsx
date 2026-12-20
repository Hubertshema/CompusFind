import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { generateSEO } from '../utils/seo';

function upsertMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export default function SEOHead(props) {
  const location = useLocation();
  const { title, description, image, imageAlt, type, noindex, structuredData } = props;

  useEffect(() => {
    const metadata = generateSEO({
      pathname: location.pathname,
      search: location.search,
      title,
      description,
      image,
      imageAlt,
      type,
      noindex,
      structuredData,
    });

    document.title = metadata.title;
    upsertMeta('name', 'description', metadata.description);
    upsertMeta('name', 'robots', metadata.robots);
    upsertMeta('property', 'og:title', metadata.title);
    upsertMeta('property', 'og:description', metadata.description);
    upsertMeta('property', 'og:url', metadata.canonical);
    upsertMeta('property', 'og:site_name', 'CampusFind');
    upsertMeta('property', 'og:type', metadata.type);
    upsertMeta('property', 'og:locale', 'en_US');
    upsertMeta('property', 'og:image', metadata.image);
    upsertMeta('property', 'og:image:alt', metadata.imageAlt);
    upsertMeta('property', 'og:image:width', '1200');
    upsertMeta('property', 'og:image:height', '630');
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', metadata.title);
    upsertMeta('name', 'twitter:description', metadata.description);
    upsertMeta('name', 'twitter:image', metadata.image);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = metadata.canonical;

    let structuredDataScript = document.getElementById('campusfind-structured-data');
    if (!structuredDataScript) {
      structuredDataScript = document.createElement('script');
      structuredDataScript.id = 'campusfind-structured-data';
      structuredDataScript.type = 'application/ld+json';
      document.head.appendChild(structuredDataScript);
    }
    structuredDataScript.textContent = JSON.stringify(metadata.structuredData);
  }, [
    location.pathname,
    location.search,
    title,
    description,
    image,
    imageAlt,
    type,
    noindex,
    structuredData,
  ]);

  return null;
}
