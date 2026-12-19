import { useLocalSearchParams } from "expo-router";

import ProfileScreen from "@/components/layout/ProfileScreen";

export default function UserProfileRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <ProfileScreen userId={id} />;
}
