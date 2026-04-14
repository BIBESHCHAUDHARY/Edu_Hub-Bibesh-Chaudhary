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
  MessageSquare,
  MessagesSquare,
  Search,
  Star,
  Bell,
  User,
  Users2Icon,
} from "lucide-react";

export const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: BookOpen, label: "Courses", path: "/courses" },
  { icon: Info, label: "About us", path: "/about-us" },
  { icon: Contact, label: "Contact us", path: "/contact-us" },
];

export const adminSidebar = [
  { name: "Dashboard", href: "/admin", icon: Home },
  { name: "Institutes", href: "/admin/institutes", icon: Building2 },
  { name: "Instructors", href: "/admin/instructors", icon: Users2Icon },
  { name: "Categories", href: "/admin/categories", icon: Tags },
  { name: "Tags", href: "/admin/tags", icon: Tags },
  { name: "Plans", href: "/admin/plans", icon: DollarSign },
  {
    name: "Subscriptions",
    href: "/admin/plans/subscriptions",
    icon: BarChart2,
  },
  { name: "Payments", href: "/admin/payments", icon: DollarSign },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart2 },
  { name: "Contact", href: "/admin/contact-submissions", icon: Contact },
  { name: "Support", href: "/admin/support", icon: LifeBuoy },
];

export const instituteSidebar = [
  { name: "Dashboard", href: "/institute", icon: Home },
  { name: "Instructors", href: "/institute/instructors", icon: Users },
  { name: "Courses", href: "/institute/courses", icon: BookOpen },
  { name: "Categories", href: "/institute/categories", icon: LayoutList },
  { name: "Bundles", href: "/institute/bundles", icon: Layers },
  { name: "Enrollments", href: "/institute/enrollments", icon: Users },
  { name: "Revenue", href: "/institute/revenue", icon: DollarSign },
  { name: "Reports", href: "/institute/reports", icon: BarChart2 },
  { name: "Support", href: "/institute/support", icon: LifeBuoy },
];

export const instructorSidebar = [
  { name: "Dashboard", href: "/instructor", icon: Home },
  { name: "My Profile", href: "/instructor/profile", icon: User },
  { name: "My Courses", href: "/instructor/courses", icon: BookOpen },
  { name: "Messages", href: "/instructor/chat", icon: MessagesSquare },
  { name: "Earnings", href: "/instructor/earnings", icon: DollarSign },
  { name: "Discussions", href: "/instructor/discussions", icon: MessageSquare },
  { name: "Support", href: "/instructor/support", icon: LifeBuoy },
  { name: "Analytics", href: "/instructor/analytics", icon: BarChart2 },
];

export const userSidebar = [
  { name: "Home", href: "/student", icon: Home },
  { name: "Browse Courses", href: "/student/courses", icon: Search },
  { name: "Messages", href: "/student/chat", icon: MessagesSquare },
  { name: "Bundles", href: "/student/bundles", icon: Layers },
  { name: "My Courses", href: "/student/my-courses", icon: BookOpen },
  { name: "Certificates", href: "/student/certificates", icon: Star },
  { name: "Notifications", href: "/student/notifications", icon: Bell },
  { name: "Profile", href: "/student/profile", icon: User },
  { name: "Support", href: "/student/support", icon: LifeBuoy },
];
