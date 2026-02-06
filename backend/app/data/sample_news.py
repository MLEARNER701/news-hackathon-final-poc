"""Sample news data for PoC"""

SAMPLE_NEWS = [
    {
        "id": "news_001",
        "title": "청년 월세 지원금 월 30만원 유지...소득 기준은 완화",
        "content": "정부가 2024년 청년 월세 지원 사업을 발표했다. 월 최대 30만원까지 지원하며, 소득 기준이 중위소득 60%에서 70%로 완화됐다. 청년 주거 안정을 위한 정부의 지속적인 노력이 이어지고 있다.",
        "summary": "2024년 청년 월세 지원금 월 30만원 유지, 소득 기준 중위소득 70%로 완화",
        "published_at": "2024-01-15T09:00:00Z",
        "source": "매일경제",
        "category": "정책",
        "keywords": ["청년", "월세", "지원금", "복지"],
        "url": "https://www.mk.co.kr/news/economy/1",
        "industry": None,
        "entities": ["국토교통부", "기획재정부"],
        "topic_chain_id": "chain_youth_rent_001",
        "is_latest_in_chain": False,
        "sentiment": "positive"
    },
    {
        "id": "news_002",
        "title": "청년 월세 지원, 3월부터 50만원으로 확대",
        "content": "기획재정부는 청년 월세 지원금을 3월부터 월 50만원으로 확대한다고 발표했다. 지원 대상도 확대되어 더 많은 청년들이 혜택을 받을 수 있게 됐다.",
        "summary": "청년 월세 지원금 3월부터 월 50만원으로 확대 예정",
        "published_at": "2024-03-01T10:30:00Z",
        "source": "매일경제",
        "category": "정책",
        "keywords": ["청년", "월세", "지원금", "확대"],
        "url": "https://www.mk.co.kr/news/economy/2",
        "industry": None,
        "entities": ["기획재정부"],
        "topic_chain_id": "chain_youth_rent_001",
        "is_latest_in_chain": False,
        "sentiment": "positive"
    },
    {
        "id": "news_003",
        "title": "청년 월세 지원 조건 완화, 1인가구도 신청 가능",
        "content": "국토교통부가 청년 월세 지원 사업의 신청 조건을 대폭 완화했다. 기존 무주택 세대주 요건이 사라지고 1인 가구도 신청이 가능해졌다. 6월부터 시행된다.",
        "summary": "청년 월세 지원 1인가구 신청 가능, 무주택 세대주 요건 폐지",
        "published_at": "2024-06-15T14:00:00Z",
        "source": "매일경제",
        "category": "정책",
        "keywords": ["청년", "월세", "지원", "1인가구"],
        "url": "https://www.mk.co.kr/news/economy/3",
        "industry": None,
        "entities": ["국토교통부"],
        "topic_chain_id": "chain_youth_rent_001",
        "is_latest_in_chain": True,
        "sentiment": "positive"
    },
    {
        "id": "news_004",
        "title": "반도체 최호황기 … D램 값 폭등으로 SK하이닉스·삼성전자 연일 신고가",
        "content": "AI 서버 수요 급증으로 D램 가격이 3개월 연속 상승하고 있다. SK하이닉스와 삼성전자 주가가 연일 신고가를 경신 중이다. HBM(고대역폭메모리) 수요가 핵심 동력이다.",
        "summary": "AI 수요로 D램 가격 폭등, 반도체 업종 최호황기 진입",
        "published_at": "2025-01-10T09:30:00Z",
        "source": "매일경제",
        "category": "산업",
        "keywords": ["반도체", "D램", "SK하이닉스", "삼성전자", "HBM"],
        "url": "https://www.mk.co.kr/news/industry/1",
        "industry": "semiconductor",
        "entities": ["SK하이닉스", "삼성전자", "엔비디아"],
        "topic_chain_id": "chain_semi_001",
        "is_latest_in_chain": True,
        "sentiment": "positive"
    },
    {
        "id": "news_005",
        "title": "이차전지 악재… 연이은 공급 계약 해지",
        "content": "국내 이차전지 업체들의 공급 계약 해지가 잇따르고 있다. 글로벌 전기차 수요 둔화와 중국 업체와의 가격 경쟁이 원인으로 분석된다.",
        "summary": "이차전지 업계 공급 계약 해지 잇따라, 전기차 수요 둔화 영향",
        "published_at": "2025-01-12T11:00:00Z",
        "source": "매일경제",
        "category": "산업",
        "keywords": ["이차전지", "배터리", "전기차", "공급계약"],
        "url": "https://www.mk.co.kr/news/industry/2",
        "industry": "battery",
        "entities": ["LG에너지솔루션", "삼성SDI"],
        "topic_chain_id": "chain_battery_001",
        "is_latest_in_chain": True,
        "sentiment": "negative"
    },
    {
        "id": "news_006",
        "title": "청년도약계좌 가입자 100만 돌파…정부 추가 지원 검토",
        "content": "청년도약계좌 가입자가 출시 1년 만에 100만 명을 돌파했다. 정부는 성공적인 청년 자산형성 지원 정책으로 평가하며, 추가 혜택 확대를 검토 중이다.",
        "summary": "청년도약계좌 100만 가입 돌파, 정부 추가 지원 검토",
        "published_at": "2025-01-08T08:00:00Z",
        "source": "매일경제",
        "category": "정책",
        "keywords": ["청년도약계좌", "자산형성", "정부지원"],
        "url": "https://www.mk.co.kr/news/economy/4",
        "industry": None,
        "entities": ["금융위원회", "서민금융진흥원"],
        "topic_chain_id": "chain_youth_account_001",
        "is_latest_in_chain": True,
        "sentiment": "positive"
    },
    {
        "id": "news_007",
        "title": "HBM4 수요 폭발적 증가 전망…삼성-SK 수주 경쟁",
        "content": "엔비디아의 차세대 AI 칩에 들어갈 HBM4 수요가 폭발적으로 증가할 것으로 전망된다. 삼성전자와 SK하이닉스가 수주 경쟁에 돌입했다.",
        "summary": "HBM4 수요 폭발 전망, 삼성-SK 수주 경쟁 본격화",
        "published_at": "2025-01-15T10:00:00Z",
        "source": "매일경제",
        "category": "산업",
        "keywords": ["HBM4", "반도체", "AI", "엔비디아"],
        "url": "https://www.mk.co.kr/news/industry/3",
        "industry": "semiconductor",
        "entities": ["삼성전자", "SK하이닉스", "엔비디아"],
        "topic_chain_id": "chain_semi_001",
        "is_latest_in_chain": True,
        "sentiment": "positive"
    },
    {
        "id": "news_008",
        "title": "서울 아파트 매매가 3개월 연속 상승…강남 주도",
        "content": "서울 아파트 매매가격이 3개월 연속 상승세를 보이고 있다. 특히 강남권 재건축 아파트가 상승을 주도하며, 전세가도 동반 상승하는 추세다.",
        "summary": "서울 아파트값 3개월 연속 상승, 강남 재건축 주도",
        "published_at": "2025-01-14T07:30:00Z",
        "source": "매일경제",
        "category": "부동산",
        "keywords": ["아파트", "서울", "부동산", "재건축"],
        "url": "https://www.mk.co.kr/news/realestate/1",
        "industry": "construction",
        "entities": ["국토교통부", "한국부동산원"],
        "topic_chain_id": "chain_realestate_001",
        "is_latest_in_chain": True,
        "sentiment": "neutral"
    },
    {
        "id": "news_009",
        "title": "바이오 신약 FDA 승인 속보…한미약품 주가 급등",
        "content": "한미약품이 개발 중인 당뇨병 신약이 FDA 승인을 획득했다. 이 소식에 주가가 장중 15% 급등하며 바이오 업종 전반에 긍정적 영향을 미쳤다.",
        "summary": "한미약품 당뇨 신약 FDA 승인, 주가 15% 급등",
        "published_at": "2025-01-16T15:00:00Z",
        "source": "매일경제",
        "category": "산업",
        "keywords": ["바이오", "신약", "FDA", "한미약품"],
        "url": "https://www.mk.co.kr/news/industry/4",
        "industry": "bio",
        "entities": ["한미약품", "FDA"],
        "topic_chain_id": "chain_bio_001",
        "is_latest_in_chain": True,
        "sentiment": "positive"
    },
    {
        "id": "news_010",
        "title": "전기차 보조금 2025년부터 차등 적용…국산차 우대",
        "content": "정부가 2025년 전기차 보조금 정책을 발표했다. 국산 배터리를 사용한 차량에 추가 보조금이 지급되며, 중국산 배터리 차량은 지원이 축소된다.",
        "summary": "2025년 전기차 보조금 국산차 우대, 중국산 배터리 차량 축소",
        "published_at": "2025-01-17T09:00:00Z",
        "source": "매일경제",
        "category": "정책",
        "keywords": ["전기차", "보조금", "배터리", "국산"],
        "url": "https://www.mk.co.kr/news/policy/1",
        "industry": "auto",
        "entities": ["산업통상자원부", "현대차", "기아"],
        "topic_chain_id": "chain_ev_001",
        "is_latest_in_chain": True,
        "sentiment": "neutral"
    }
]

SAMPLE_CLUSTERS = [
    {
        "cluster_id": "cluster_youth_rent",
        "topic": "청년 주거 정책",
        "news_ids": ["news_001", "news_002", "news_003"],
        "news_count": 3,
        "date_range": "2024-01-15 ~ 2024-06-15"
    },
    {
        "cluster_id": "cluster_semiconductor",
        "topic": "반도체 산업 동향",
        "news_ids": ["news_004", "news_007"],
        "news_count": 2,
        "date_range": "2025-01-10 ~ 2025-01-15"
    },
    {
        "cluster_id": "cluster_battery",
        "topic": "이차전지 산업",
        "news_ids": ["news_005"],
        "news_count": 1,
        "date_range": "2025-01-12"
    }
]

SAMPLE_ACTIONS = [
    {
        "id": "action_001",
        "title": "청년월세 한시 특별지원",
        "description": "청년의 주거비 부담 완화를 위한 월세 지원 사업",
        "action_type": "정책 신청",
        "eligibility_criteria": {
            "age_group": ["20대", "30대"],
            "housing_type": ["월세"],
            "income_level": ["3천만원 미만", "3천-5천만원", "5천-7천만원"]
        },
        "benefit_amount": "월 최대 20만원 (12개월)",
        "benefit_description": "총 최대 240만원 지원",
        "deadline": "2025-02-28",
        "application_url": "https://www.bokjiro.go.kr/",
        "required_documents": ["주민등록등본", "소득확인서류", "임대차계약서 사본", "통장 사본"],
        "related_news_ids": ["news_001", "news_002", "news_003"]
    },
    {
        "id": "action_002",
        "title": "청년도약계좌",
        "description": "청년의 자산형성을 위한 정부 지원 적금",
        "action_type": "정책 신청",
        "eligibility_criteria": {
            "age_group": ["20대", "30대"],
            "employment_status": ["직장인", "자영업"],
            "income_level": ["3천만원 미만", "3천-5천만원", "5천-7천만원"]
        },
        "benefit_amount": "3년 후 최대 5,000만원",
        "benefit_description": "정부 기여금 + 이자 포함",
        "deadline": "2025-12-31",
        "application_url": "https://www.kinfa.or.kr/",
        "required_documents": ["신분증", "소득증빙서류", "재직증명서"],
        "related_news_ids": ["news_006"]
    },
    {
        "id": "action_003",
        "title": "청년 구직활동지원금",
        "description": "미취업 청년의 구직활동 지원",
        "action_type": "정책 신청",
        "eligibility_criteria": {
            "age_group": ["20대", "30대"],
            "employment_status": ["구직중", "학생"],
            "income_level": ["3천만원 미만", "3천-5천만원"]
        },
        "benefit_amount": "월 50만원 (6개월)",
        "benefit_description": "총 최대 300만원 지원",
        "deadline": "2025-06-30",
        "application_url": "https://www.work.go.kr/",
        "required_documents": ["주민등록등본", "구직등록증", "소득증빙서류"],
        "related_news_ids": []
    },
    {
        "id": "action_004",
        "title": "전기차 보조금 신청",
        "description": "전기차 구매 시 정부 보조금 지원",
        "action_type": "정책 신청",
        "eligibility_criteria": {
            "age_group": ["20대", "30대", "40대", "50대", "60대 이상"]
        },
        "benefit_amount": "최대 680만원",
        "benefit_description": "국산 배터리 차량 추가 지원",
        "deadline": "2025-12-31",
        "application_url": "https://www.ev.or.kr/",
        "required_documents": ["차량 계약서", "신분증", "통장 사본"],
        "related_news_ids": ["news_010"]
    }
]

INDUSTRY_DATA = {
    "semiconductor": {
        "industry": "semiconductor",
        "industry_kr": "반도체",
        "signal": "positive",
        "signal_reason": "호재 뉴스 85%",
        "news_count": 12,
        "trend": "up",
        "headline": "반도체 최호황기 … D램 값 폭등",
        "ai_summary": "2024년 4분기부터 반도체 업황이 급격히 개선되고 있습니다. AI 서버용 HBM 수요가 폭발적으로 증가하면서 D램과 낸드 가격이 3개월 연속 상승하고 있습니다.",
        "key_points": [
            "AI 서버용 HBM 수요 급증",
            "D램/낸드 가격 3개월 연속 상승",
            "엔비디아 HBM4 수요 전망 긍정적"
        ],
        "sentiment_stats": {"positive": 10, "negative": 1, "neutral": 1},
        "etfs": [
            {"name": "KODEX AI반도체핵심장비", "ticker": "471290", "return_1m": "+12.5%", "top_holdings": ["SK하이닉스", "삼성전자", "한미반도체"]},
            {"name": "TIGER 반도체", "ticker": "091160", "return_1m": "+8.3%", "top_holdings": ["삼성전자", "SK하이닉스", "DB하이텍"]}
        ]
    },
    "battery": {
        "industry": "battery",
        "industry_kr": "이차전지",
        "signal": "negative",
        "signal_reason": "악재 뉴스 72%",
        "news_count": 15,
        "trend": "down",
        "headline": "이차전지 악재… 연이은 공급 계약 해지",
        "ai_summary": "글로벌 전기차 수요 둔화와 중국 업체와의 가격 경쟁 심화로 국내 이차전지 업체들이 어려움을 겪고 있습니다. 공급 계약 해지가 잇따르고 있어 주의가 필요합니다.",
        "key_points": [
            "글로벌 전기차 수요 둔화",
            "중국 업체와 가격 경쟁 심화",
            "주요 공급 계약 해지 잇따라"
        ],
        "sentiment_stats": {"positive": 3, "negative": 11, "neutral": 1},
        "etfs": [
            {"name": "KODEX 이차전지산업", "ticker": "305720", "return_1m": "-5.2%", "top_holdings": ["LG에너지솔루션", "삼성SDI", "에코프로비엠"]},
            {"name": "TIGER 2차전지테마", "ticker": "305540", "return_1m": "-4.8%", "top_holdings": ["LG화학", "삼성SDI", "SK이노베이션"]}
        ]
    },
    "bio": {
        "industry": "bio",
        "industry_kr": "바이오",
        "signal": "positive",
        "signal_reason": "호재 뉴스 67%",
        "news_count": 8,
        "trend": "up",
        "headline": "바이오 신약 FDA 승인 속보…한미약품 주가 급등",
        "ai_summary": "국내 바이오 기업들의 신약 개발 성과가 이어지고 있습니다. 한미약품의 FDA 승인 소식이 업종 전반에 긍정적 영향을 미치고 있습니다.",
        "key_points": [
            "한미약품 당뇨 신약 FDA 승인",
            "국내 바이오 기업 파이프라인 확대",
            "글로벌 기술이전 계약 증가"
        ],
        "sentiment_stats": {"positive": 6, "negative": 1, "neutral": 1},
        "etfs": [
            {"name": "KODEX 바이오", "ticker": "244580", "return_1m": "+6.7%", "top_holdings": ["셀트리온", "삼성바이오로직스", "한미약품"]}
        ]
    },
    "construction": {
        "industry": "construction",
        "industry_kr": "건설",
        "signal": "neutral",
        "signal_reason": "중립 뉴스 55%",
        "news_count": 10,
        "trend": "stable",
        "headline": "서울 아파트 매매가 3개월 연속 상승…강남 주도",
        "ai_summary": "부동산 시장이 회복 조짐을 보이고 있으나, 고금리 기조가 지속되면서 불확실성이 존재합니다. 강남권 중심의 선별적 상승세가 나타나고 있습니다.",
        "key_points": [
            "서울 아파트 매매가 3개월 연속 상승",
            "강남 재건축 중심 상승",
            "고금리로 인한 불확실성 존재"
        ],
        "sentiment_stats": {"positive": 3, "negative": 2, "neutral": 5},
        "etfs": [
            {"name": "KODEX 건설", "ticker": "117700", "return_1m": "+2.1%", "top_holdings": ["삼성물산", "현대건설", "대우건설"]}
        ]
    },
    "auto": {
        "industry": "auto",
        "industry_kr": "자동차",
        "signal": "neutral",
        "signal_reason": "중립 뉴스 50%",
        "news_count": 9,
        "trend": "stable",
        "headline": "전기차 보조금 2025년부터 차등 적용…국산차 우대",
        "ai_summary": "전기차 시장에서 국산차 우대 정책이 시행되면서 현대차, 기아에 긍정적 영향이 예상됩니다. 다만 글로벌 전기차 수요 둔화 우려도 존재합니다.",
        "key_points": [
            "국산 배터리 차량 보조금 우대",
            "현대차-기아 경쟁력 강화 예상",
            "글로벌 전기차 수요 둔화 우려"
        ],
        "sentiment_stats": {"positive": 4, "negative": 1, "neutral": 4},
        "etfs": [
            {"name": "KODEX 자동차", "ticker": "091180", "return_1m": "+1.5%", "top_holdings": ["현대차", "기아", "현대모비스"]}
        ]
    }
}

SAMPLE_USER_PROFILE = {
    "id": "user_001",
    "user_id": "user_001",
    "age_group": "20대",
    "region": "서울",
    "housing_type": "월세",
    "income_level": "3천-5천만원",
    "employment_status": "직장인",
    "company_size": "중소기업",
    "interests": ["청년정책", "부동산", "투자"],
    "investment_interests": ["반도체", "바이오"],
    "preferred_difficulty": "standard"
}
