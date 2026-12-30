import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type {
  Professional,
} from '../types/professional';


interface Props {
  professional: Professional;

  onViewDetails?: (professional: Professional) => void;
}


export default function ProfessionalCard({
  professional,
  onViewDetails,
}: Props) {

  const [expanded, setExpanded] = useState(false);

  const p = professional;

  const profession =
    p.profession.charAt(0).toUpperCase() +
    p.profession.slice(1);

  const accent =
    p.profession === 'psychiatrist'
      ? '#DCEBF1'
      : p.profession === 'therapist'
      ? '#F1DEE3'
      : '#E4DFF3';

  return (
    <View style={styles.card}>

      <View style={styles.header}>

        <View
          style={[
            styles.avatar,
            { backgroundColor: accent },
          ]}
        >
          <Ionicons
            name="person-outline"
            size={27}
            color="#655B96"
          />
        </View>

        <View style={styles.headerText}>

          <Text style={styles.name}>
            {p.full_name}
          </Text>

          <Text style={styles.profession}>
            {profession}
          </Text>

          {!!p.qualifications && (
            <Text style={styles.qualification}>
              {p.qualifications}
            </Text>
          )}

        </View>

      </View>

      <View style={styles.tags}>

        {(p.specialties ?? []).map((item, index) => (
          <View
            key={`${item}-${index}`}
            style={[
              styles.tag,
              { backgroundColor: accent },
            ]}
          >
            <Text style={styles.tagText}>
              {item}
            </Text>
          </View>
        ))}

      </View>

      <View style={styles.divider} />

      <View style={styles.feeRow}>

        <View style={styles.infoRow}>
          <Ionicons
            name="location-outline"
            size={17}
            color="#655B96"
          />

          <Text style={styles.infoText}>
            {p.city}
          </Text>
        </View>

        <Text style={styles.fee}>
          {p.consultation_fee != null
            ? `Rs. ${p.consultation_fee.toLocaleString()}`
            : 'Fee unavailable'}
        </Text>

      </View>

      {p.experience_years != null && (
        <View style={styles.infoRow}>

          <Ionicons
            name="briefcase-outline"
            size={17}
            color="#655B96"
          />

          <Text style={styles.infoText}>
            {p.experience_years} years experience
          </Text>

        </View>
      )}

      <View style={styles.infoRow}>

        <Ionicons
          name="videocam-outline"
          size={17}
          color="#655B96"
        />

        <Text style={styles.infoText}>
          {(p.consultation_type ?? [])
            .map(type =>
              type === 'in_person'
                ? 'In-person'
                : type === 'online'
                ? 'Online'
                : type
            )
            .join(' • ') || 'Not specified'}
        </Text>

      </View>

      {(p.is_demo || !p.verified) && (
        <View style={styles.demoBox}>
          <Ionicons
            name="information-circle-outline"
            size={17}
            color="#986211"
          />

          <Text style={styles.demoText}>
            {p.is_demo
              ? 'Fictional demo profile. Not available for booking.'
              : 'Professional is not verified.'}
          </Text>
        </View>
      )}

      {expanded && (
        <View style={styles.details}>

          <Text style={styles.detailLabel}>
            Clinic
          </Text>

          <Text style={styles.infoText}>
            {p.clinic_name ?? 'Not available'}
          </Text>

          <Text style={styles.detailLabel}>
            Languages
          </Text>

          <Text style={styles.infoText}>
            {p.languages?.join(', ') || 'Not provided'}
          </Text>

          {!!p.clinic_address && (
            <Text style={styles.infoText}>
              {p.clinic_address}
            </Text>
          )}

        </View>
      )}

      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.button}
        onPress={() => setExpanded(previous => !previous)}
      >
        <Text style={styles.buttonText}>
          {expanded
            ? 'Hide details'
            : 'View profile details'}
        </Text>

        <Ionicons
          name={
            expanded
              ? 'chevron-up'
              : 'chevron-down'
          }
          size={17}
          color="#655B96"
        />

      </TouchableOpacity>

      {!!onViewDetails && (
        <TouchableOpacity
          style={styles.askButton}
          onPress={() => onViewDetails(p)}
        >
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={16}
            color="#655B96"
          />

          <Text style={styles.buttonText}>
            Ask AI about this profile
          </Text>
        </TouchableOpacity>
      )}

    </View>
  );
}


const styles = StyleSheet.create({

  card: {
    backgroundColor: '#FAF9F6',
    borderRadius: 22,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E4DFF3',
    gap: 12,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerText: {
    flex: 1,
    gap: 4,
  },

  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#050505',
  },

  profession: {
    fontSize: 13,
    fontWeight: '600',
    color: '#655B96',
  },

  qualification: {
    fontSize: 12,
    color: '#4E545A',
    lineHeight: 18,
  },

  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },

  tag: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  tagText: {
    fontSize: 11,
    color: '#51476D',
    fontWeight: '500',
  },

  divider: {
    height: 1,
    backgroundColor: '#E4DFD8',
  },

  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  fee: {
    fontSize: 17,
    fontWeight: '700',
    color: '#655B96',
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  infoText: {
    fontSize: 13,
    color: '#4E545A',
    lineHeight: 19,
    flexShrink: 1,
  },

  demoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7EAD3',
    padding: 10,
    borderRadius: 12,
    gap: 7,
  },

  demoText: {
    flex: 1,
    color: '#805517',
    fontSize: 11,
    lineHeight: 16,
  },

  details: {
    backgroundColor: '#EEEBE4',
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },

  detailLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#655B96',
  },

  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#B2ADE2',
    paddingVertical: 12,
    borderRadius: 13,
    gap: 8,
  },

  buttonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#655B96',
  },

  askButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 6,
  },

});