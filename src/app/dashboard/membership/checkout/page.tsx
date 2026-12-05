import { redirect } from "next/navigation";

// Payments happen on each course page (Paystack). This old placeholder route
// now sends anyone who lands here to the course catalogue.
export default function MembershipCheckoutPage() {
  redirect("/dashboard/courses");
}
