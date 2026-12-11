a!imageField(
  labelPosition: "COLLAPSED",
  images: {
    if(
      ri!isUser,
      a!userImage_26r2(
        user: ri!username,
        link: a!userRecordLink(user: ri!username)
      ),
      a!documentImage(document: ri!photoId, caption: ri!caption)
    )
  },
  size: a!defaultValue(
    value: ri!imageSize,
    default: "TINY"
  ),
  style: "AVATAR"
)