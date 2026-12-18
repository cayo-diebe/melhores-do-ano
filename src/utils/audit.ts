import { Category, Participant, RoomState } from '../types';

export interface AuditVoteEntry {
  voterId: string;
  voterName: string;
  nomineeId: string;
  nomineeName: string;
  nomineeRole: string;
  isCategoryWinner: boolean;
  timestampFormatted: string;
  rawTimestamp: number;
}

export interface AuditCategoryReport {
  id: string;
  title: string;
  tag: string;
  winner: {
    id: string;
    name: string;
    role: string;
    totalVotes: number;
  } | null;
  totalVotes: number;
  votes: AuditVoteEntry[];
}

export interface AuditReportData {
  metadata: {
    appName: string;
    roomId: string;
    createdAtFormatted: string;
    exportedAtFormatted: string;
    rawCreatedAt: number;
    rawExportedAt: number;
    totalParticipants: number;
    totalCategories: number;
    totalVotesCast: number;
  };
  participants: Array<{
    id: string;
    name: string;
    isHost: boolean;
    joinedAtFormatted: string;
    rawJoinedAt: number;
  }>;
  categories: AuditCategoryReport[];
}

export function buildAuditData(
  roomState: RoomState,
  categories: Category[],
  participants: Participant[]
): AuditReportData {
  const exportedAt = Date.now();

  const formatDate = (ts: number) => {
    try {
      return new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'medium',
        timeZone: 'America/Sao_Paulo',
      }).format(new Date(ts));
    } catch {
      return new Date(ts).toLocaleString('pt-BR');
    }
  };

  let totalVotesCount = 0;

  const categoriesReport: AuditCategoryReport[] = categories.map((cat) => {
    const rawVotes = roomState.votes[cat.id] || [];
    totalVotesCount += rawVotes.length;

    const winnerId = roomState.winners[cat.id];
    const winnerNominee = cat.nominees.find((n) => n.id === winnerId);
    const winnerVotesCount = rawVotes.filter((v) => v.nomineeId === winnerId).length;

    const enrichedVotes: AuditVoteEntry[] = rawVotes.map((v) => {
      const nominee = cat.nominees.find((n) => n.id === v.nomineeId);
      const isWinner = v.nomineeId === winnerId;

      return {
        voterId: v.voterId,
        voterName: v.voterName,
        nomineeId: v.nomineeId,
        nomineeName: nominee?.name || 'Candidato Desconhecido',
        nomineeRole: nominee?.role || 'N/A',
        isCategoryWinner: isWinner,
        timestampFormatted: formatDate(v.timestamp),
        rawTimestamp: v.timestamp,
      };
    });

    return {
      id: cat.id,
      title: cat.title,
      tag: cat.tag || 'GERAL',
      winner: winnerNominee
        ? {
            id: winnerNominee.id,
            name: winnerNominee.name,
            role: winnerNominee.role || '',
            totalVotes: winnerVotesCount,
          }
        : null,
      totalVotes: rawVotes.length,
      votes: enrichedVotes,
    };
  });

  return {
    metadata: {
      appName: 'Melhores do Ano Fat Family',
      roomId: roomState.roomId,
      createdAtFormatted: formatDate(roomState.createdAt),
      exportedAtFormatted: formatDate(exportedAt),
      rawCreatedAt: roomState.createdAt,
      rawExportedAt: exportedAt,
      totalParticipants: participants.length,
      totalCategories: categories.length,
      totalVotesCast: totalVotesCount,
    },
    participants: participants.map((p) => ({
      id: p.id,
      name: p.name,
      isHost: p.isHost,
      joinedAtFormatted: formatDate(p.joinedAt),
      rawJoinedAt: p.joinedAt,
    })),
    categories: categoriesReport,
  };
}

/**
 * Downloads full audit report in JSON format
 */
export function downloadAuditJson(data: AuditReportData) {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  triggerBrowserDownload(
    blob,
    `auditoria-fat-family-${data.metadata.roomId.toLowerCase()}-${Date.now()}.json`
  );
}

/**
 * Downloads full audit report in UTF-8 CSV format with BOM for Excel compatibility
 */
export function downloadAuditCsv(data: AuditReportData) {
  const escapeCsv = (str: string | number | boolean) => {
    const val = String(str ?? '');
    if (val.includes('"') || val.includes(',') || val.includes('\n') || val.includes(';')) {
      return `"${val.replace(/"/g, '""')}"`;
    }
    return `"${val}"`;
  };

  const headers = [
    'Horário (Brasília)',
    'Timestamp Unix',
    'ID da Sala',
    'ID Categoria',
    'Categoria',
    'Tag Categoria',
    'ID do Votante',
    'Nome do Votante',
    'ID Candidato',
    'Candidato Votado',
    'Cargo do Candidato',
    'Voto Foi no Vencedor?',
    'Vencedor Oficial da Categoria',
  ];

  const rows: string[] = [headers.map(escapeCsv).join(';')];

  data.categories.forEach((cat) => {
    if (cat.votes.length === 0) {
      // Record categories with zero votes as well
      rows.push(
        [
          data.metadata.exportedAtFormatted,
          data.metadata.rawExportedAt,
          data.metadata.roomId,
          cat.id,
          cat.title,
          cat.tag,
          'N/A',
          'SEM VOTOS',
          'N/A',
          'N/A',
          'N/A',
          'NAO',
          cat.winner?.name || 'Nenhum',
        ]
          .map(escapeCsv)
          .join(';')
      );
    } else {
      cat.votes.forEach((vote) => {
        rows.push(
          [
            vote.timestampFormatted,
            vote.rawTimestamp,
            data.metadata.roomId,
            cat.id,
            cat.title,
            cat.tag,
            vote.voterId,
            vote.voterName,
            vote.nomineeId,
            vote.nomineeName,
            vote.nomineeRole,
            vote.isCategoryWinner ? 'SIM' : 'NAO',
            cat.winner?.name || 'N/A',
          ]
            .map(escapeCsv)
            .join(';')
        );
      });
    }
  });

  // Prepend UTF-8 BOM (\uFEFF) so Microsoft Excel opens it seamlessly with accents
  const csvContent = '\uFEFF' + rows.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  triggerBrowserDownload(
    blob,
    `auditoria-fat-family-${data.metadata.roomId.toLowerCase()}-${Date.now()}.csv`
  );
}

function triggerBrowserDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
