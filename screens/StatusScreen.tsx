import { AppFooter } from '@/components/AppFooter';
import { AppHeader } from '@/components/AppHeader';
import EntDropdown from '@/components/EntDropdown';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useEnts } from '@/hooks/useEnts';
import { useGamesStatus } from '@/hooks/useGamesStatus';
import { getTeamId } from '@/utils/team-helper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function StatusScreen() {
  const { ents, loading: entsLoading } = useEnts();
  const [selectedEnt, setSelectedEnt] = useState<string>('ALL');
  const [teamId, setTeamId] = useState<string | null>(null);
  const [teamIdLoading, setTeamIdLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedGameId, setExpandedGameId] = useState<string | null>(null);

  const { teamsGames, loading: gamesLoading, error: gamesError } = useGamesStatus(teamId);

  // Convert ENT to team_id when ENT changes
  useEffect(() => {
    async function updateTeamId() {
      setTeamIdLoading(true);
      try {
        if (selectedEnt === 'ALL') {
          setTeamId(null);
        } else {
          const id = await getTeamId(selectedEnt);
          setTeamId(id);
        }
      } catch (error) {
        setTeamId(null);
      } finally {
        setTeamIdLoading(false);
      }
    }
    updateTeamId();
  }, [selectedEnt]);

  // Filter games based on search query
  const filteredTeamsGames = useMemo(() => {
    if (!searchQuery.trim()) {
      return teamsGames;
    }

    const query = searchQuery.toLowerCase().trim();
    return teamsGames
      .map((team) => {
        const filteredGames = team.games.filter(
          (game) =>
            game.game_name.toLowerCase().includes(query) ||
            team.team_code.toLowerCase().includes(query) ||
            team.team_name.toLowerCase().includes(query)
        );
        return { ...team, games: filteredGames };
      })
      .filter((team) => team.games.length > 0);
  }, [teamsGames, searchQuery]);

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    const totalGames = filteredTeamsGames.reduce((sum, team) => sum + team.games.length, 0);
    const totalTeams = filteredTeamsGames.length;
    return { totalGames, totalTeams };
  }, [filteredTeamsGames]);


  // Mock status items - in real implementation, fetch from API based on game
  const getStatusItems = (gameId: string) => [
    { name: 'Login', status: 'unknown' as const },
    { name: 'Redeem', status: 'ok' as const },
    { name: 'Recharge', status: 'ok' as const },
    { name: 'New Account', status: 'unknown' as const },
    { name: 'Password Reset', status: 'unknown' as const },
  ];

  const getStatusIcon = (status: 'ok' | 'unknown' | 'error') => {
    switch (status) {
      case 'ok':
        return <Ionicons name="checkmark-circle" size={24} color="#22c55e" />;
      case 'error':
        return <Ionicons name="close-circle" size={24} color="#ef4444" />;
      default:
        return <Ionicons name="help-circle" size={24} color="#f59e0b" />;
    }
  };

  const renderTeamSection = ({ item: team }: { item: typeof filteredTeamsGames[0] }) => (
    <View style={styles.teamSection}>
      <View style={styles.teamHeader}>
        <ThemedText style={styles.teamTitle}>
          {team.team_code} - {team.team_name}
        </ThemedText>
        <ThemedText style={styles.teamGameCount}>{team.games.length} games</ThemedText>
      </View>
      <View style={styles.gamesList}>
        {team.games.map((game) => {
          const isExpanded = expandedGameId === game.id;
          const statusItems = getStatusItems(game.id);

          return (
            <View key={game.id} style={styles.gameRowContainer}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  setExpandedGameId(isExpanded ? null : game.id);
                }}>
                <LinearGradient
                  colors={['#f3f4f6', '#e5e7eb']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.gameCard}>
                  <View style={styles.gameCardContent}>
                    <ThemedText style={styles.gameName} numberOfLines={1}>
                      {game.game_name}
                    </ThemedText>
                    <View style={styles.gameActions}>
                      <View style={styles.statusIcon}>
                        {game.status === 'ok' ? (
                          <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
                        ) : (
                          <Ionicons name="help-circle" size={20} color="#f59e0b" />
                        )}
                      </View>
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={(e) => {
                          e.stopPropagation();
                          setExpandedGameId(isExpanded ? null : game.id);
                        }}>
                        <Ionicons
                          name={isExpanded ? 'chevron-up' : 'chevron-down'}
                          size={18}
                          color="#6b7280"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </LinearGradient>
              </TouchableOpacity>

              {/* Expanded Status Items */}
              {isExpanded && (
                <View style={styles.expandedContent}>
                  <View style={styles.statusItemsList}>
                    {statusItems.map((item, index) => (
                      <View key={index} style={styles.statusItem}>
                        <ThemedText style={styles.statusItemName}>{item.name}</ThemedText>
                        <View style={styles.statusIconContainer}>
                          {getStatusIcon(item.status)}
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <AppHeader title="Status" />
      <View style={styles.content}>
        {/* Filters Section */}
        <View style={styles.filtersSection}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#9ca3af" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by team or game..."
              placeholderTextColor="#9ca3af"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          {!entsLoading && ents.length > 0 && (
            <View style={styles.dropdownWrapper}>
              <EntDropdown ents={ents} selectedEnt={selectedEnt} onEntChange={setSelectedEnt} />
            </View>
          )}
        </View>

        {/* Summary Section */}
        <View style={styles.summarySection}>
          <ThemedText style={styles.summaryText}>
            Showing {summaryStats.totalGames} games across {summaryStats.totalTeams} teams
          </ThemedText>
        </View>

        {/* Content Section */}
        {teamIdLoading || gamesLoading ? (
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color="#2563eb" />
            <ThemedText style={styles.loadingText}>Loading status...</ThemedText>
          </View>
        ) : gamesError ? (
          <View style={styles.centerContent}>
            <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
            <ThemedText style={styles.errorText}>Error: {gamesError}</ThemedText>
          </View>
        ) : filteredTeamsGames.length === 0 ? (
          <View style={styles.centerContent}>
            <Ionicons name="search-outline" size={48} color="#9ca3af" />
            <ThemedText style={styles.emptyText}>
              {searchQuery ? 'No games found matching your search' : 'No games available'}
            </ThemedText>
          </View>
        ) : (
          <FlatList
            data={filteredTeamsGames}
            renderItem={renderTeamSection}
            keyExtractor={(item) => item.team_code}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
      <AppFooter />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  filtersSection: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    minHeight: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
    paddingVertical: 10,
  },
  dropdownWrapper: {
    minWidth: 130,
  },
  summarySection: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  summaryText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
  errorText: {
    marginTop: 12,
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center',
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  teamSection: {
    marginBottom: 24,
  },
  teamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  teamTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  teamGameCount: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  gamesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gameRowContainer: {
    width: '48%',
    marginBottom: 8,
  },
  gameCard: {
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
  },
  gameCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  gameName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginRight: 12,
  },
  gameActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButton: {
    padding: 4,
  },
  statusIcon: {
    padding: 2,
  },
  expandedContent: {
    backgroundColor: '#ffffff',
    borderLeftWidth: 2,
    borderLeftColor: '#e5e7eb',
    marginTop: 4,
    paddingLeft: 12,
    paddingRight: 12,
    paddingTop: 12,
    paddingBottom: 8,
    borderRadius: 8,
  },
  statusItemsList: {
    gap: 12,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  statusItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  statusIconContainer: {
    padding: 4,
  },
});
