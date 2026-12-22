/**
 * Configuration centralisée des médias visuels de Campus Innovation Group.
 * Pour remplacer la photo du hero par une vraie photo : changez uniquement `heroImage.src` (format paysage 16:9 recommandé).
 */
export const mediaConfig = {
  heroImage: {
    src: "/images/hero-cig.jpg",
    alt: "Des étudiants et mentors de Campus Innovation Group travaillent ensemble autour d'un ordinateur portable.",
    caption: "Image d'illustration",
    width: 1024,
    height: 576,
    blurDataURL:
      "data:image/webp;base64,UklGRuQAAABXRUJQVlA4INgAAABQBACdASoYAA4APt1apkyopSOiMAgBEBuJQBUesWlZqeL3kLsAVTKv4V8AAP7F9y/oLNIc61ItbZak3At65vG9ud2VNu+LVH2JpdW9jggCpqvY62vld9IapFkVk/Fp9IRVuPSSAS742PC3V/+5BJ6tU8M4Kt1muCxCZaHzF0bQaaSktI7NooPAML5UfwQGSvY+LQNa6OlZZXrZ01WptJlMc9O46lPEPUr6SYMSj04AVfl0qk5kL8Cqf9Eq++a2v8e72A3uSJZlzRagrmPMLJP2aGseXwzFEAA=",
    focalPoint: {
      desktop: "55% 50%",
      tablet: "52% 45%",
      mobile: "52% 55%",
    },
  },
} as const;
