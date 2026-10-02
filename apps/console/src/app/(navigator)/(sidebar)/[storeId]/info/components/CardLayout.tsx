import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@ssurak/ui/components/layouts/card";

type CardLayoutProps = {
  title: string;
  children: React.ReactNode;
};

export default function CardLayout({ title, children }: CardLayoutProps) {
  return (
    <Card>
      <CardHeader className="p-4">
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
