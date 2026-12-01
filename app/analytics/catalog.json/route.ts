import { blogUrl, filterPosts, pageCount } from '@/lib/blog';
import { getCategories, getPosts, getProjects } from '@/lib/content';

export const dynamic = 'force-static';

export async function GET() {
  const [posts, projects, categories] = await Promise.all([getPosts(), getProjects(), getCategories()]);
  const value = /^[a-zA-Z0-9_.-]{1,80}$/;
  const catalog: Record<string, { type: string; contentId?: string }> = {};
  for (const post of posts) {
    if (value.test(post.slug) && post.slug !== 'page' && post.slug !== 'category') {
      catalog[`/blog/${post.slug}`] = { type: 'blog_detail', contentId: value.test(post._id) ? post._id : undefined };
    }
  }
  for (const project of projects) {
    if (project.status === 'public' && value.test(project.slug)) {
      catalog[`/portfolio/${project.slug}`] = { type: 'portfolio_detail', contentId: value.test(project._id) ? project._id : undefined };
    }
  }
  for (const category of ['All', ...categories.filter(name => value.test(name))]) {
    const pages = pageCount(filterPosts(posts, category).length);
    for (let page = 1; page <= pages; page++) catalog[blogUrl(category, page)] = { type: 'blog' };
  }
  return Response.json(catalog);
}
