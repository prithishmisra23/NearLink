import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { Message } from '@/types';
import { getTransportColor } from '@/services/transport';

interface Props {
  message: Message;
  isMe: boolean;
  showTimestamp?: boolean;
}

function DeliveryIcon({ status }: { status: Message['deliveryStatus'] }) {
  switch (status) {
    case 'sending':
      return <Feather name="clock" size={10} color="#8A94A6" />;
    case 'sent':
      return <Feather name="check" size={10} color="#8A94A6" />;
    case 'delivered':
      return <Feather name="check-circle" size={10} color="#8A94A6" />;
    case 'read':
      return <Feather name="check-circle" size={10} color="#4F8EF7" />;
    case 'failed':
      return <Feather name="x-circle" size={10} color="#FF4757" />;
    case 'queued':
      return <Feather name="wifi-off" size={10} color="#8A94A6" />;
    default:
      return null;
  }
}

export default function MessageBubble({ message, isMe, showTimestamp }: Props) {
  if (message.isDeleted) {
    return (
      <View style={[styles.wrapper, isMe ? styles.wrapperMe : styles.wrapperThem]}>
        <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem, styles.deletedBubble]}>
          <Text style={styles.deletedText}>Message deleted</Text>
        </View>
      </View>
    );
  }

  if (message.type === 'system') {
    return (
      <View style={styles.systemWrapper}>
        <Text style={styles.systemText}>{message.content}</Text>
      </View>
    );
  }

  const transportColor = getTransportColor(message.transportUsed);
  const timeStr = new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={[styles.wrapper, isMe ? styles.wrapperMe : styles.wrapperThem]}>
      <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
        <Text style={[styles.content, isMe ? styles.contentMe : styles.contentThem]}>
          {message.content}
        </Text>
        <View style={styles.meta}>
          <View style={[styles.transportDot, { backgroundColor: transportColor }]} />
          {showTimestamp && <Text style={styles.time}>{timeStr}</Text>}
          {isMe && <DeliveryIcon status={message.deliveryStatus} />}
        </View>
      </View>
      {message.hopCount !== undefined && message.hopCount > 0 && (
        <Text style={styles.hopLabel}>via mesh ({message.hopCount} hop{message.hopCount > 1 ? 's' : ''})</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    maxWidth: '78%',
    marginVertical: 2,
    marginHorizontal: 12,
  },
  wrapperMe: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  wrapperThem: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 4,
  },
  bubbleMe: {
    backgroundColor: '#2D6FD4',
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: '#1C2235',
    borderBottomLeftRadius: 4,
  },
  deletedBubble: {
    opacity: 0.5,
  },
  content: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    lineHeight: 22,
  },
  contentMe: {
    color: '#FFFFFF',
  },
  contentThem: {
    color: '#FFFFFF',
  },
  deletedText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#8A94A6',
    fontStyle: 'italic',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-end',
  },
  transportDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    opacity: 0.7,
  },
  time: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.45)',
  },
  hopLabel: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: '#F59E0B',
    marginTop: 2,
    marginHorizontal: 4,
  },
  systemWrapper: {
    alignSelf: 'center',
    marginVertical: 8,
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: '#1C2235',
    borderRadius: 12,
  },
  systemText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#8A94A6',
    textAlign: 'center',
  },
});
