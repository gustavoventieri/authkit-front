import Link from "next/link";
import { StatusPage } from "@/components/shared/status-page";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/app";

export default function NotFound() {
  return (
    <StatusPage title="Page not found" description="The page you're looking for doesn't exist or has moved.">
      <Link href={routes.home} className={buttonVariants()}>
        Go to home
      </Link>
    </StatusPage>
  );
}
