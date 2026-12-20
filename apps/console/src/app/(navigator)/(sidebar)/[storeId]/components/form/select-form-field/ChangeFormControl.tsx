import { Button } from "@ssurak/ui/components/buttons/button";
import { cn } from "@ssurak/ui/lib/utils";

type ChangeFormControlProps = {
  hasChildren?: boolean;
  isRenderChild?: number | undefined;
  setIsRenderChild: (value: number | undefined) => void;
  commit: () => void;
};

/** 보이는 높이(36px)는 두고 터치 영역만 44px 이상으로 넓힌다. */
const TOUCH_AREA =
  "relative after:absolute after:inset-x-0 after:-inset-y-[5px] after:content-['']";

export default function ChangeFormControl({
  hasChildren,
  isRenderChild,
  setIsRenderChild,
  commit,
}: ChangeFormControlProps) {
  if (!hasChildren) return null;

  return (
    <div className="ml-auto">
      {isRenderChild === undefined ? (
        <Button
          type="button"
          variant={"outline"}
          className={cn("shadow-none", TOUCH_AREA)}
          onClick={() => setIsRenderChild(-1)}
        >
          관리
        </Button>
      ) : (
        <Button
          type="button"
          className={cn("shadow-none", TOUCH_AREA)}
          onClick={commit}
        >
          완료
        </Button>
      )}
    </div>
  );
}
