from django.urls import path
from .views import (
    conversations,
    create_conversation,
    conversation_messages,
    create_message,
    add_message_reaction,
    forward_message,
    pin_message,
    unpin_message,
    get_pinned_messages,
    search_messages,
    upload_attachment,
    create_group_conversation,
    add_group_member,
    remove_group_member,
    promote_group_member,
    demote_group_member,
    update_group_name,
    delete_group,
    delete_attachment,
)

urlpatterns = [
    path(
        "conversations/",
        conversations,
        name="conversations",
    ),
    path(
        "conversations/create/",
        create_conversation,
        name="create-conversation",
    ),
    path(
        "conversations/<int:conversation_id>/messages/",
        conversation_messages,
        name="conversation-messages",
    ),
    path(
        "conversations/<int:conversation_id>/messages/send/",
        create_message,
        name="create-message",
    ),
    path(
        "conversations/<int:conversation_id>/messages/<int:message_id>/reactions/",
        add_message_reaction,
        name="add-message-reaction",
    ),
    path(
    "conversations/<int:conversation_id>/messages/<int:message_id>/forward/",
    forward_message,
    name="forward-message",
    ),
        # Pin message
    path(
        "conversations/<int:conversation_id>/messages/<int:message_id>/pin/",
        pin_message,
        name="pin-message",
    ),

    # Unpin message
    path(
        "conversations/<int:conversation_id>/messages/<int:message_id>/unpin/",
        unpin_message,
        name="unpin-message",
    ),

    # Get pinned messages
    path(
        "conversations/<int:conversation_id>/pinned-messages/",
        get_pinned_messages,
        name="pinned-messages",
    ),
    # Search messages
    path(
        "messages/search/",
        search_messages,
        name="search-messages",
    ),
    path(
    "conversations/<int:conversation_id>/messages/<int:message_id>/attachments/",
    upload_attachment,
    name="upload-attachment",
    ),
    path(
    "groups/",
    create_group_conversation,
    name="create-group-conversation",
    ),
    path(
    "groups/<int:conversation_id>/members/",
    add_group_member,
    name="add-group-member",
    ),
    path(
    "groups/<int:conversation_id>/members/<int:user_id>/",
    remove_group_member,
    name="remove-group-member",
    ),
    path(
    "groups/<int:conversation_id>/members/<int:user_id>/promote/",
    promote_group_member,
    name="promote-group-member",
    ),
    path(
    "groups/<int:conversation_id>/members/<int:user_id>/demote/",
    demote_group_member,
    name="demote-group-member",
    ),
    path(
    "groups/<int:conversation_id>/update-name/",
    update_group_name,
    name="update-group-name",
    ),
    path(
    "groups/<int:conversation_id>/delete/",
    delete_group,
    name="delete-group",
    ),

    #delete api url
    path(
    "conversations/<int:conversation_id>/messages/<int:message_id>/attachments/<int:attachment_id>/",
    delete_attachment,
    name="delete-attachment",
    ),
]

