import {Platform} from 'react-native';

interface UndeliverableCopy {
  noLongerAvailable: string;
  notCompleted: string;
  withdrawnRefunding: string;
}

export const undeliverableText = (
  record: {withdrawnAfterDelivery?: boolean} | undefined,
  copy: UndeliverableCopy,
): string => {
  if (Platform.OS !== 'android') {
    return copy.noLongerAvailable;
  }
  return record?.withdrawnAfterDelivery
    ? copy.withdrawnRefunding
    : copy.notCompleted;
};
