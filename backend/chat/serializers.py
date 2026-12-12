from rest_framework import serializers
from django.contrib.auth import get_user_model

from .models import (
    Conversation,
    ConversationParticipant,
    Message,
    MessageReaction,
    PinnedMessage,
    MessageAttachment,
)

User = get_user_model()

# ==================================
# Message Attachment Serializer
# ==================================

class MessageAttachmentSerializer(serializers.ModelSerializer):

    class Meta:
        model = MessageAttachment

        fields = [
            "id",
            "message",
            "file",
            "file_name",
            "file_type",
            "file_size",
            "uploaded_at",
        ]

        read_only_fields = [
            "id",
            "message",
            "file_name",
            "file_type",
            "file_size",
            "uploaded_at",
        ]


# ==================================
# Message Serializer
# ==================================

class MessageSerializer(serializers.ModelSerializer):

    sender_username = serializers.CharField(
        source="sender.username",
        read_only=True,
    )

    attachments = MessageAttachmentSerializer(
    many=True,
    read_only=True,
    )

    content = serializers.CharField(
    required=False,
    allow_blank=True,
    )

    class Meta:
        model = Message

        fields = [
            "id",
            "conversation",
            "sender",
            "sender_username",
            "content",
            "timestamp",
            "is_delivered",
            "is_read",
            "delivered_at",
            "read_at",
            "is_edited",
            "edited_at",
            "reply_to",
            "is_forwarded",
            "forwarded_from",
            "attachments",
        ]

        read_only_fields = [
            "id",
            "conversation",
            "sender",
            "sender_username",
            "timestamp",
            "is_delivered",
            "is_read",
            "delivered_at",
            "read_at",
            "is_edited",
            "edited_at",
            "is_forwarded",
            "forwarded_from",
            "attachments",
        ]

    def validate_content(self, value):
        return value.strip()


# ==================================
# Group Member Serializer
# ==================================

class GroupMemberSerializer(serializers.ModelSerializer):

    user_id = serializers.IntegerField(
        source="user.id",
        read_only=True,
    )

    username = serializers.CharField(
        source="user.username",
        read_only=True,
    )

    class Meta:
        model = ConversationParticipant

        fields = [
            "user_id",
            "username",
            "role",
            "joined_at",
        ]


# ==================================
# Conversation Serializer
# ==================================

class ConversationSerializer(serializers.ModelSerializer):

    participant_1_username = serializers.CharField(
        source="participant_1.username",
        read_only=True,
    )

    participant_2_username = serializers.CharField(
        source="participant_2.username",
        read_only=True,
    )

    members = GroupMemberSerializer(
        source="participants",
        many=True,
        read_only=True,
    )

    class Meta:
        model = Conversation

        fields = [
            "id",
            "participant_1",
            "participant_1_username",
            "participant_2",
            "participant_2_username",
            "name",
            "is_group",
            "members",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "participant_1",
            "participant_1_username",
            "participant_2",
            "participant_2_username",
            "name",
            "is_group",
            "members",
            "created_at",
        ]


# ==================================
# Message Reaction Serializer
# ==================================

class MessageReactionSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source="user.username",
        read_only=True,
    )

    class Meta:
        model = MessageReaction

        fields = [
            "id",
            "message",
            "user",
            "username",
            "emoji",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "message",
            "user",
            "username",
            "created_at",
        ]


# ==================================
# Pinned Message Serializer
# ==================================

class PinnedMessageSerializer(serializers.ModelSerializer):

    pinned_by_username = serializers.CharField(
        source="pinned_by.username",
        read_only=True,
    )

    class Meta:
        model = PinnedMessage

        fields = [
            "id",
            "conversation",
            "message",
            "pinned_by",
            "pinned_by_username",
            "pinned_at",
        ]

        read_only_fields = [
            "id",
            "conversation",
            "message",
            "pinned_by",
            "pinned_by_username",
            "pinned_at",
        ]

# ==================================
# User Search Serializer
# ==================================

class UserSearchSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            "id",
            "username",
        ]


# ==================================
# Register Serializer
# ==================================

class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8,
    )

    class Meta:
        model = User

        fields = [
            "id",
            "username",
            "email",
            "password",
        ]

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)