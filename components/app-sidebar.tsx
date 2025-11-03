"use client";

import { useState, useEffect } from "react";
import {
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  SquareTerminal,
  Truck,
  Users,
  DollarSign,
  BarChart3,
  Shield,
  Package,
  Code,
  AlertTriangle,
  FileSearch,
  Settings,
  FileSignature,
  ClipboardCheck,
  Scale,
  Clock,
  Wrench,
  CreditCard,
  BarChart2,
  LogOut,
  Search,
} from "lucide-react";

import { NavMain } from "@/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "@/components/ui/sidebar";
import { signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image";
import logo from "@/public/LMS_Logo.jpg";
import { Separator } from "@radix-ui/react-separator";

// Mining ERP navigation data
export const data = {
  user: {
    name: "Mining Admin",
    email: "admin@miningsuite.com",
    avatar: "/avatars/mining-admin.jpg",
  },
  teams: [
    {
      name: "Mining Suite ERP",
      logo: GalleryVerticalEnd,
      plan: "Enterprise",
    },
  ],
  navMain: [
    {
      title: "Master Data",
      url: "#",
      icon: SquareTerminal,
      isActive: true,
      items: [
        {
          title: "Users",
          url: "/window/user",
        },
        {
          title: "Roles",
          url: "/window/role",
        },
        {
          title: "Locations",
          url: "/window/location",
        },
        {
          title: "Vehicles & Equipment",
          url: "/window/vehicle",
        },
        {
          title: "Spare Parts Catalog",
          url: "/window/spare_part",
        },
        {
          title: "Employees",
          url: "/window/employee",
        },
        {
          title: "Contractors",
          url: "/window/contractor",
        },
        {
          title: "System Configurations",
          url: "/window/system_config",
        },
        {
          title: "Contracts",
          url: "/window/contract",
        },
        {
          title: "Contract Rate Cards",
          url: "/window/contract_rate_card",
        },
        {
          title: "Mineral Permits",
          url: "/window/mineral_permit",
        },
        {
          title: "Materials",
          url: "/window/material",
        },
        {
          title: "Customers",
          url: "/window/customer",
        },
        {
          title: "Customers",
          url: "/window/customer",
        },{
          title: "Fuel Tank",
          url: "/window/fuel_tank",
        },
      ],
    },
    {
      title: "Operations",
      url: "#",
      icon: Truck,
      items: [
        {
          title: "Production Management",
          url: "/window/production_record",
        },
        {
          title: "Diesel Consumption",
          url: "/window/fuel_transaction",
        },
        {
          title: "Vehicle Maintenance",
          url: "/window/maintenance_record",
        },
        {
          title: "GPS & Movement",
          url: "/window/gps_tracking",
        },
        {
          title: "Work Orders",
          url: "/window/work_order",
        },
        {
          title: "SLA Events",
          url: "/window/sla_event",
        },
        {
          title: "Weighbridge Tickets",
          url: "/window/weighbridge_ticket",
        },
        {
          title: "Dispatches",
          url: "/window/dispatch",
        },
        {
          title: "Timesheets",
          url: "/window/timesheet",
        },
        {
          title: "Maintenance Work Orders",
          url: "/window/maintenance_work_order",
        },
        {
          title: "Spare Part Stocks",
          url: "/window/spare_part_stock",
        },
        {
          title: "Spare Part Movements",
          url: "/window/spare_part_movement",
        },
        {
          title: "Permits to Work",
          url: "/window/permit_to_work",
        },
      ],
    },
    {
      title: "Human Resources",
      url: "#",
      icon: Users,
      items: [
        {
          title: "Attendance & Shifts",
          url: "/window/attendance_record",
        },
        {
          title: "Payroll",
          url: "/window/payroll_record",
        },
        {
          title: "Leave Requests",
          url: "/window/leave_request",
        },
        // {
        //   title: "Canteen & Food",
        //   url: "/window/canteen",
        // },
        // {
        //   title: "Training & Safety",
        //   url: "/window/training",
        // },
      ],
    },
    {
      title: "HSE & Compliance",
      url: "#",
      icon: Shield,
      items: [
        // {
        //   title: "Incident Reporting",
        //   url: "/window/incidents",
        // },
        // {
        //   title: "DGMS Compliance",
        //   url: "/window/dgms",
        // },
        // {
        //   title: "Environmental",
        //   url: "/window/environmental",
        // },
        {
          title: "Safety Audits",
          url: "/window/audit_log",
        },
        {
          title: "Alerts",
          url: "/window/alert",
        },
      ],
    },
    {
      title: "Procurement",
      url: "#",
      icon: Package,
      items: [
        {
          title: "procurement",
          url: "/window/procurement",
        },
        {
          title: "Purchase Orders",
          url: "/window/purchase_order",
        },
        {
          title: "Stores & Inventory",
          url: "/window/inventory_item",
        },
        {
          title: "Supplier Management",
          url: "/window/supplier",
        },
      ],
    },
    {
      title: "Finance & Costing",
      url: "#",
      icon: DollarSign,
      items: [
        // {
        //   title: "Expense Recording",
        //   url: "/window/expenses",
        // },
        {
          title: "Cost Allocation",
          url: "/window/cost_center",
        },
        {
          title: "Clients",
          url: "/window/client",
        },
        {
          title: "Sales Invoices",
          url: "/window/invoice",
        },
        {
          title: "Invoice Lines",
          url: "/window/invoice_line",
        },
        {
          title: "Payments",
          url: "/window/payment",
        },
        {
          title: "Reports",
          url: "/window/report_schema",
        },
      ],
    },
    {
      title: "Reports",
      url: "#",
      icon: BarChart2,
      isActive: true,
      items: [
         {
          title: "Dashboard",
          url: "/dashboard",
        },
        {
          title: "Department Wise Employees by Location",
          url: "/report/86dcb1b4-3c98-45f0-bb5c-3bbbd01084e9",
        },
        {
          title: "dashboard header",
          url: "/report/77bcb012-7526-4a54-adc9-b86929bf61ed",
        },
      ],
    }
  ],
};

export const navMain = data.navMain; // Export navMain for use in other components

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
  permissions?: string[]; // Updated to match localStorage key
  location?: string | null;
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [user, setUser] = useState<User | null>(null);
  const [filteredNavMain, setFilteredNavMain] = useState(data.navMain);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ title: string; url: string }[]>([]);
  const router = useRouter();
  console.log({user})

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData) as User;
        setUser(parsedUser);

        // Filter navMain based on user's permissions with subitem filtering
        const hasPermission = (item: typeof data.navMain[number]) => {
          // Always show if no user or no permissions
          if (!parsedUser || !parsedUser.permissions) return true;

          const userPermissions = parsedUser.permissions || [];
          // Filter subitems to only those in permissions
          const filteredItems = item.items.filter((subItem) =>
            userPermissions.includes(subItem.title)
          );

          // Show parent if it has at least one permitted subitem
          return filteredItems.length > 0;
        };

        const filtered = data.navMain
          .map((item) => ({
            ...item,
            items: item.items.filter((subItem) =>
              parsedUser?.permissions?.includes(subItem.title) || false
            ),
          }))
          .filter(hasPermission);
        setFilteredNavMain(filtered);
      } catch (error) {
        console.error("Error parsing user data:", error);
        localStorage.removeItem("user");
      }
    }
  }, []);

  // Filter navMain based on search query
  useEffect(() => {
    if (!user) return;

    let baseFiltered = data.navMain;

    // Apply permission filter first
    if (user.permissions) {
      baseFiltered = data.navMain
        .map((item) => ({
          ...item,
          items: item.items.filter((subItem) =>
            user.permissions?.includes(subItem.title) || false
          ),
        }))
        .filter((item) => item.items.length > 0);
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const results: { title: string; url: string }[] = [];
      baseFiltered.forEach((item) => {
        item.items.forEach((subItem) => {
          if (subItem.title.toLowerCase().includes(query)) {
            results.push({ title: subItem.title, url: subItem.url });
          }
        });
      });
      setSearchResults(results);
      setFilteredNavMain(baseFiltered);
    } else {
      setSearchResults([]);
      setFilteredNavMain(baseFiltered);
    }
  }, [user, searchQuery]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (searchResults.length > 0) {
        router.push(searchResults[0].url);
        setSearchQuery("");
        setSearchResults([]);
      }
    }
  };

  const handleLogout = async () => {
    try {
      // Clear localStorage items
      localStorage.removeItem("user");
      localStorage.removeItem("appTheme");

      // Perform NextAuth signout and redirect to login
      await signOut({
        redirect: false,
      });
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
      // Fallback: Clear local data and redirect even if signOut fails
      localStorage.clear();
      router.push("/login");
    }
  };

  // Ensure avatar is always provided to NavUser
  const safeUser = user || data.user;
  const navUserProps = {
    ...safeUser,
    avatar: safeUser.avatar || "/avatars/default.jpg", // Fallback avatar if undefined
  };

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <div onClick={()=>router.push('/')}  className="cursor-pointer">       
        <Image
          src={logo}
          alt="Company Logo"
          className=" max-h-16 w-auto mx-auto mb-2 mt-4"
        />
        </div>
        <div className="relative mt-2">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 bg-transparent" />
          <input
            type="text"
            placeholder="Search menu items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            className="w-full pl-8 pr-2 py-1 text-sm  border border-gray-700 rounded-md"
          />
          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-[#0f172a] border border-input rounded-sm shadow-lg z-10 max-h-48 overflow-y-auto">
              {searchResults.map((result, index) => (
                <div
                  key={index}
                  className=" p-2 text-xs text-white hover:bg-accent cursor-pointer"
                  onClick={() => {router.push(result.url);setSearchQuery("")}}
                >
                  {result.title}
                </div>
              ))}
            </div>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={filteredNavMain} />
      </SidebarContent>
      <SidebarFooter className="gap-y-2">
        <div className="text-center  space-y-1 text-smn">
          <div>{user?.role}</div>
          <div>{user?.location}</div>
        </div>
        <div className="flex pb-3 justify-center items-center cursor-pointer" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Log out
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
