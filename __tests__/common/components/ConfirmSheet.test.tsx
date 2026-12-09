import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { Button } from "../../../src/common/components/Button";
import { BASIC_BUTTON } from "../../../src/common/lib/basicButton";
import { ConfirmSheet } from "../../../src/common/components/ConfirmSheet";
import { ButtonVariant } from "../../../src/common/enums/button";
import { IconName } from "../../../src/common/enums/icon";

describe("ConfirmSheet", () => {
  it("버튼을 누르면 맞는 핸들러를 부른다", () => {
    const onPrimary: jest.Mock = jest.fn();
    const onSecondary: jest.Mock = jest.fn();
    let renderer: ReactTestRenderer | undefined;

    act(() => {
      renderer = create(
        <ConfirmSheet
          visible
          title="삭제할까요?"
          body="되돌릴 수 없어요."
          primaryText="삭제"
          secondaryText="취소"
          onPrimary={onPrimary}
          onSecondary={onSecondary}
          onDismiss={onSecondary}
          primaryVariant={ButtonVariant.DANGER}
        />
      );
    });
    act(() => renderer?.root.findByProps({ accessibilityLabel: "삭제", accessibilityRole: "button" }).props.onPress());

    expect(onPrimary).toHaveBeenCalledTimes(1);
    expect(onSecondary).not.toHaveBeenCalled();
  });
});

describe("Button", () => {
  it("아이콘이 있어도 그려지고 비활성일 때 누를 수 없다고 알린다", () => {
    let renderer: ReactTestRenderer | undefined;

    act(() => {
      renderer = create(<Button {...BASIC_BUTTON} label="공유" icon={IconName.REFRESH} onPress={jest.fn()} disabled />);
    });

    expect(renderer?.root.findByProps({ accessibilityLabel: "공유" }).props.accessibilityState).toEqual({
      disabled: true,
    });
  });
});
