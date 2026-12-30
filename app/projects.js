import { basePath } from "./paths";
export const projects = [
  [
    "Ushtyle",
    "Fashion retail",
    "www.ushtyle.mu",
    "Shop clothing and bags with size guides, quick add and order tracking.",
  ],
  [
    "The Flash Group",
    "Agency",
    "www.theflashgroups.com",
    "A home for the group’s advertising, design, events and digital marketing services.",
  ],
  [
    "Event Works",
    "Events studio",
    "eventworks.mu",
    "Exhibitions, live productions, brand activations and event briefs.",
  ],
  [
    "My Experience Shop",
    "Online retail",
    "www.myexperienceshop.com",
    "An online storefront for shoppers in Mauritius.",
  ],
  [
    "Leylak Tech",
    "Product studio",
    "www.leylak.tech",
    "A showcase of web, mobile, AI and automation services.",
  ],
  [
    "Model Management Mauritius",
    "Talent platform",
    "www.modelmanagement.mu",
    "An Indian Ocean talent platform for the Flash Group.",
  ],
  [
    "Trait d’Union Ltée",
    "Outdoor advertising",
    "www.tdultee.com",
    "Billboards, signage and custom displays.",
  ],
  [
    "Flash Models",
    "Brand activation",
    "www.flashmodels.mu",
    "Event staffing and brand activation services.",
  ],
  [
    "MediQueue",
    "Clinic app demo",
    "clinic-app-jade.vercel.app",
    "Appointment booking, live queues and wait times for patients and clinic teams.",
  ],
  [
    "RetailPulse",
    "Dashboard",
    "retailpulse-dashboard-one.vercel.app",
    "A personal retail dashboard project deployed on Vercel.",
  ],
  [
    "Super U",
    "Supermarket concept",
    "superu-ljdo-seven.vercel.app",
    "A bilingual supermarket with recipes, offers and shopping lists.",
  ],
  [
    "Botique",
    "Fashion storefront",
    "botique-eight.vercel.app",
    "A fashion concept with curated looks, quick views and wishlists.",
  ],
  [
    "Maurizen",
    "Showroom concept",
    "maurizen.vercel.app",
    "A digital showroom for decorative sculptures.",
  ],
  [
    "Teak Me",
    "Furniture concept",
    "teakme.vercel.app",
    "Explore furniture by room, category and material.",
  ],
  [
    "Aquatic Luxury",
    "Catalogue concept",
    "aquatic-luxury.vercel.app",
    "Browse ornamental fish, explore species and check their care requirements.",
  ],
].map(([name, type, domain, description], id) => ({
  id,
  name,
  type,
  description,
  url: "https://" + domain + "/",
  image: basePath + "/work/" + id + ".jpg",
}));
export const order = [1, 4, 5, 12, 13, 11, 0, 8, 2, 14, 3, 6, 7, 9, 10];
