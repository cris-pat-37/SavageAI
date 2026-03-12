import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.jsx";

export default function ModelSelector() {
  return (
    <Select defaultValue="gpt-4o-mini">
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a model" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="gpt-4o-mini">gpt-4o-mini</SelectItem>
        <SelectItem value="gpt-4.1-mini">gpt-4.1-mini</SelectItem>
        <SelectItem value="gpt-4.1">gpt-4.1</SelectItem>
      </SelectContent>
    </Select>
  );
}

