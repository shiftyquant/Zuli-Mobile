import { useChatStore } from "@/src/store/chatStore";
import type { ContractState } from "@/src/store/chatStore";

export function useContractActions(chatId: string | undefined) {
  const updateContractState = useChatStore((s) => s.updateContractState);

  const setContractState = (state: ContractState) => {
    if (chatId) updateContractState(chatId, state);
  };

  return { setContractState };
}
