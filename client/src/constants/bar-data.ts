import {
  Contact,
  Home,
  Info,
  Building2,
  Tags,
  DollarSign,
  BarChart2,
  LifeBuoy,
  Users,
  BookOpen,
  LayoutList,
  Layers,
  FilePlus2,
  MessageSquare,
  Search,
  Star,
  Bell,
  User,
  Users2Icon,
} from "lucide-react";

export const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Info, label: "About us", path: "/about-us" },
  { icon: Contact, label: "Contact us", path: "/contact-us" },
];

export const adminSidebar = [
  { name: "Dashboard", href: "/admin/dash", icon: Home },
  { name: "Institutes", href: "/admin/institutes", icon: Building2 },
  { name: "Instructors", href: "/admin/instructors", icon: Users2Icon },
  { name: "Categories", href: "/admin/categories", icon: Tags },
  { name: "Payments", href: "/admin/payments", icon: DollarSign },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart2 },
  { name: "Support", href: "/admin/support", icon: LifeBuoy },
];

export const instituteSidebar = [
  { name: "Dashboard", href: "/institute/dash", icon: Home },
  { name: "Instructors", href: "/institute/instructors", icon: Users },
  { name: "Courses", href: "/institute/courses", icon: BookOpen },
  { name: "Categories", href: "/institute/categories", icon: LayoutList },
  { name: "Bundles", href: "/institute/bundles", icon: Layers },
  { name: "Enrollments", href: "/institute/enrollments", icon: Users },
  { name: "Revenue", href: "/institute/revenue", icon: DollarSign },
  { name: "Reports", href: "/institute/reports", icon: BarChart2 },
];

export const instructorSidebar = [
  { name: "Dashboard", href: "/instructor/dash", icon: Home },
  { name: "My Profile", href: "/instructor/profile", icon: User },
  { name: "Create Course", href: "/instructor/create-course", icon: FilePlus2 },
  { name: "My Courses", href: "/instructor/courses", icon: BookOpen },
  { name: "Discussions", href: "/instructor/discussions", icon: MessageSquare },
  { name: "Analytics", href: "/instructor/analytics", icon: BarChart2 },
];

export const userSidebar = [
  { name: "Home", href: "/user/dash", icon: Home },
  { name: "Browse Courses", href: "/user/courses", icon: Search },
  { name: "My Courses", href: "/user/my-courses", icon: BookOpen },
  { name: "Certificates", href: "/user/certificates", icon: Star },
  { name: "Notifications", href: "/user/notifications", icon: Bell },
  { name: "Profile", href: "/user/profile", icon: User },
];
