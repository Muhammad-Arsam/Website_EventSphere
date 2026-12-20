import type { Metadata } from "next";
import OrganizerOnly from "@/components/access/OrganizerOnly";
import TeamMembersDashboard from "@/components/teamMembers/TeamMembersDashboard";

export const metadata: Metadata = {
  title: "Team Members | EventSphere",
  description: "Add and manage the people who help you run your events.",
};

export default function TeamMembersPage() {
  return (
    <OrganizerOnly>
      <TeamMembersDashboard />
    </OrganizerOnly>
  );
}
