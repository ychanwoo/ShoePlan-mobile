import { ShoeForm } from "@/components/forms/ShoeForm";
import { useAppState } from "@/providers/AppProvider";
import { Redirect } from "expo-router";
export default function Add() {
  const { token } = useAppState();
  return token ? <ShoeForm mode="add" /> : <Redirect href="/login" />;
}
