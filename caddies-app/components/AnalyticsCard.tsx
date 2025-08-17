import { StyleSheet } from 'react-native';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';

export type AnalyticsCardProps = {
  title: string;
  value: number;
  subtitle?: string;
  lightColor?: string;
  darkColor?: string;
};

export function AnalyticsCard({ 
  title, 
  value, 
  subtitle, 
  lightColor = '#f8f9fa', 
  darkColor = '#2d3748' 
}: AnalyticsCardProps) {
  return (
    <ThemedView 
      style={styles.card} 
      lightColor={lightColor} 
      darkColor={darkColor}
    >
      <ThemedText type="subtitle" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText type="title" style={styles.value}>
        {value.toLocaleString()}
      </ThemedText>
      {subtitle && (
        <ThemedText style={styles.subtitle}>
          {subtitle}
        </ThemedText>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    opacity: 0.8,
  },
  value: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    opacity: 0.6,
  },
});
