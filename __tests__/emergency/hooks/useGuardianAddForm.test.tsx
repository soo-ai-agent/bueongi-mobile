import { act, create } from "react-test-renderer";
import { useGuardianAddForm, type GuardianAddForm } from "../../../src/emergency/hooks/useGuardianAddForm";

let addForm: GuardianAddForm;
let clearCalls: number = 0;
let addedCalls: number = 0;

function Probe(): null {
  addForm = useGuardianAddForm(
    () => {
      clearCalls += 1;
    },
    () => {
      addedCalls += 1;
    },
  );
  return null;
}

beforeEach(() => {
  clearCalls = 0;
  addedCalls = 0;
  act(() => {
    create(<Probe />);
  });
});

test("등록이 끝나면 등록을 시작한 폼을 닫고 입력을 비운다", () => {
  act(() => addForm.openAddForm());
  const finishAdding: GuardianAddForm["finishAdding"] = addForm.finishAdding;

  act(() => finishAdding([]));

  expect(addedCalls).toBe(1);
  expect(addForm.isAddFormOpen).toBe(false);
  expect(clearCalls).toBe(1);
});

test("등록을 기다리는 사이 닫았다 다시 연 폼은 앞선 등록이 끝나도 닫지 않는다", () => {
  act(() => addForm.openAddForm());
  const finishAdding: GuardianAddForm["finishAdding"] = addForm.finishAdding;
  act(() => addForm.closeAddForm());
  act(() => addForm.openAddForm());

  act(() => finishAdding([]));

  expect(addedCalls).toBe(1);
  expect(addForm.isAddFormOpen).toBe(true);
  expect(clearCalls).toBe(1);
});
