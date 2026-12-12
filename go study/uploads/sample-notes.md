# 作業系統核心複習筆記：CPU 排程與死結 (Deadlock)

## 一、CPU 排程演算法 (CPU Scheduling)
1. **FCFS (First-Come, First-Served)**：
   - 非搶佔式 (Non-preemptive)，依到達順序執行。
   - 缺點：容易產生**護衛效應 (Convoy Effect)**，短行程必須等待前面的長行程執行完畢，導致平均等待時間偏高。
2. **SJF (Shortest-Job-First)**：
   - 選擇下一個 CPU Burst 最短的行程執行，可達到**理論上最小平均等待時間**。
   - 分為非搶佔式 SJF 與搶佔式 **SRTF (Shortest-Remaining-Time-First)**。
   - 缺點：可能導致長行程發生**飢餓 (Starvation)**，且難以準確預測下一次 CPU Burst 長度（通常使用指數平均法估算）。
3. **Round-Robin (RR，輪轉法)**：
   - 搶佔式，專門設計給分時系統 (Time-sharing)。每個行程分配固定時間配額 **Time Quantum ($q$)**。
   - 若 $q$ 太大，RR 會退化成 FCFS；若 $q$ 太小，會造成過多 **Context Switch (內容切換)**，降低 CPU 使用率。
4. **Priority Scheduling (優先權排程)**：
   - 依優先權分配 CPU；解決低優先權行程飢餓的方法為 **Aging (老化)**——隨等待時間增加逐步提高其優先權。

## 二、行程同步與臨界區間 (Critical Section)
解決 Critical Section Problem 必須滿足三個條件：
1. **Mutual Exclusion (互斥)**：同一時間最多只有一個行程可進入臨界區間。
2. **Progress (進行)**：若無行程在臨界區間且有行程想進入，選擇下一個進入者的決策不能無限期延遲。
3. **Bounded Waiting (有限等待)**：行程提出進入請求後，在獲准前其他行程進入臨界區間的次數必須有上限，防止飢餓。

- **Semaphore (號誌)**：提供 `wait()` (P) 與 `signal()` (V) 兩個不可分割的原子操作 (Atomic Operations)。Binary Semaphore（值為 0 或 1）功能類似 Mutex Lock。

## 三、死結 (Deadlock)
死結發生時，一組行程互相等待彼此持有的資源而永遠無法繼續。

### 死結四大必要條件（缺一不可）
1. **Mutual Exclusion (互斥)**：資源一次只能被一個行程使用。
2. **Hold and Wait (持有並等待)**：行程已持有至少一個資源，同時等待其他行程持有的資源。
3. **No Preemption (不可搶佔)**：資源只能由持有者自願釋放，不可被強行奪取。
4. **Circular Wait (循環等待)**：存在一組等待循環 $P_0 \to P_1 \to \dots \to P_n \to P_0$。

### 死結處理策略
- **Deadlock Prevention (預防)**：破壞上述四個必要條件之一（例如強迫資源依編號遞增申請，可破壞 Circular Wait）。
- **Deadlock Avoidance (避免)**：動態檢查資源分配狀態是否處於 **Safe State (安全狀態)**，代表演算法為 **Banker's Algorithm (銀行家演算法)**。
- **Deadlock Detection & Recovery (偵測與恢復)**：允許死結發生，定期檢查 Wait-for Graph（單一實例資源）是否有環，再透過終止行程或搶佔資源恢復。
- **Ostrich Algorithm (駝鳥演算法)**：假裝死結不會發生（多數通用作業系統如 Linux/Windows 採取的務實策略）。
