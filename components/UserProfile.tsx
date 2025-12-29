import { useRouter } from "next/navigation";
import { UserIcon } from "./icons/UserIcon";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "./ui/dropdown-menu";
import { toast } from "sonner";
import Link from "next/link";
const base = process.env.NEXT_PUBLIC_BACKEND_URL;
export function UserProfile({ name, email }: { name: string; email: string }) {
  const router = useRouter();

  async function logout() {
    try {
      const res = await fetch(`${base}/auth/logout`, {
        method: "POST", // Add method for clarity
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Logout failed");
      }

      toast.success("Logged out successfully", {
        position: "top-center",
      });

      // Refresh the page to update auth state
      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error("Failed to logout. Please try again", {
        position: "top-center",
      });
      console.error("Logout error:", error);
    }
  }

  return (
    <div className="hidden md:flex items-center gap-4">
      <Link href="/dashboard">
        <Button variant="outline" size="sm">
          Dashboard
        </Button>
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <UserIcon />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{name}</p>
              <p className="text-xs leading-none text-muted-foreground">
                {email}
              </p>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem asChild>
            <Link href="/profile" className="w-full cursor-pointer">
              Profile
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href="/settings" className="w-full cursor-pointer">
              Settings
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={logout}
            className="cursor-pointer text-red-600 focus:text-red-600"
          >
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
