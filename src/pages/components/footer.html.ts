/**
 * Genera /components/footer.html (frammento HTML senza <html>/<head>) dallo stesso
 * componente Footer delle pagine Astro. Serve alla sezione /cronache/ (PHP), dove
 * assets/js/footer.js lo scarica e lo inserisce in <div data-site-footer>.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Footer from '../../components/Footer.astro';

export async function GET() {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Footer);
  return new Response(html.trim() + '\n', {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
