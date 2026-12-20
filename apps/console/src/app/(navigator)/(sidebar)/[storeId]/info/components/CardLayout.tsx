import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@ssurak/ui/components/layouts/card";

type CardLayoutProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

export default function CardLayout({
  title,
  description,
  children,
}: CardLayoutProps) {
  return (
    <Card>
      <CardHeader className="flex items-baseline gap-x-2 px-6 pt-6 pb-4">
        <CardTitle className="text-lg">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
