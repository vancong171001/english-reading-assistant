// TODO: Wrap chrome.alarms here

export async function createAlarm(
  name: string,
  alarmInfo: chrome.alarms.AlarmCreateInfo
): Promise<void> {
  // TODO: implement chrome.alarms.create wrapper
  void name;
  void alarmInfo;
}

export async function clearAlarm(name: string): Promise<boolean> {
  // TODO: implement chrome.alarms.clear wrapper
  void name;
  return false;
}

export function onAlarmTriggered(
  handler: (alarm: chrome.alarms.Alarm) => void
): () => void {
  // TODO: implement listener for chrome.alarms.onAlarm
  void handler;
  return () => {};
}
